<script setup lang="ts">
import type { Turn } from '~/components/panel/TurnEditor.vue'
import { preparePhoto } from '~/panel/photos'
import type { PanelProduct, PhotoDraft, ProductFields } from '~/types/panel'
import type { ProductCard } from '~/types/shop'

definePageMeta({ layout: 'panel', middleware: 'staff', key: route => route.path })

const { $panel } = useNuxtApp(), { ask } = useConfirm(), { attempt } = useAttempt()
const param = String(useRoute().params.id), id = ref(param === 'new' ? undefined : Number(param))
const { data: categories } = await usePageData('panel-categories', () => $panel.categories())
const { data: stored } = await usePageData<PanelProduct | null>(`panel-product-${param}`, async () => (id.value ? $panel.product(id.value) : null))

const EMPTY: ProductFields = {
  name: '', kind: '', slug: '', category: categories.value[0]?.slug ?? '', summary: '', description: '',
  price: 0, discount_percent: 0, offer_ends_at: null, stock: 0, is_active: true, facts: [{ label: '', value: '' }], options: [],
}
const fields = ref(fieldsOf(stored.value ?? EMPTY)), photos = ref<PhotoDraft[]>([]), turn = ref<Turn>({ spin: [], frames: null, modelUrl: null, model: null })
const isBackgroundKept = ref(false)
const { isChanged, mark } = useUnsaved(() => [fields.value, photos.value, turn.value])
if (stored.value) show(stored.value)

function fieldsOf(product: ProductFields): ProductFields {
  return Object.fromEntries((Object.keys(EMPTY) as (keyof ProductFields)[]).map(key => [key, structuredClone(toRaw(product[key]))])) as unknown as ProductFields
}
/** Take what the server stored as the new starting point. */
function show(product: PanelProduct) {
  fields.value = fieldsOf(product)
  photos.value = product.images.map(image => ({ ...image }))
  turn.value = { spin: product.spin, frames: null, modelUrl: product.model_url, model: null }
  stored.value = product
  mark()
}

const { isBusy, message, refusal, fields: refusals, submit } = useSubmit(async () => {
  const { images = [], model_url: oldModel = null } = stored.value ?? {}
  const facts = fields.value.facts.filter(({ label, value }) => label.trim() && value.trim())
  const options = fields.value.options.filter(({ label }) => label.trim())
  let product = await $panel.saveProduct({ ...fields.value, slug: fields.value.slug.trim(), facts, options }, id.value)
  // from here on the product exists, so another try after a failed upload changes it instead of adding a second one
  id.value = product.id
  if (JSON.stringify(photos.value.map(photo => photo.id)) !== JSON.stringify(images.map(image => image.id))) product = await $panel.savePhotos(product.id, photos.value)
  if (turn.value.frames) product = await $panel.saveSpin(product.id, turn.value.frames)
  if (turn.value.modelUrl !== oldModel) product = await $panel.saveModel(product.id, turn.value.model)
  show(product)
})
async function save() {
  if (!await submit()) return
  // the shop's own pages fetch the new version when they are opened next
  clearNuxtData(key => key === 'home' || key === 'categories' || key === 'shop' || key === `product-${fields.value.slug}`)
  void refreshNuxtData('panel-todo')
  if (param === 'new') await navigateTo(`/panel/products/${id.value}`, { replace: true })
}
async function remove() {
  if (!await ask({ title: `${fields.value.name} پاک شود؟`, text: 'کالا با عکس‌ها و نظرهایش برای همیشه پاک می‌شود. اگر فقط نمی‌خواهی دیده شود، «نمایش در فروشگاه» را خاموش کن.', action: 'پاک کردن' })) return
  if (await attempt(() => $panel.deleteProduct(id.value!), 'کالا پاک شد')) {
    mark()
    await navigateTo('/panel/products')
  }
}

const notice = computed(() => {
  if (message.value) return refusal.value || 'ذخیره نشد؛ قسمت‌های قرمز را درست کن.'
  if (isChanged.value) return 'تغییر ذخیره‌نشده داری.'
  return id.value ? 'همه‌چیز ذخیره است.' : 'نام، عکس و قیمت را وارد کن.'
})
const offer = computed({
  get: () => !!fields.value.offer_ends_at,
  set: (on) => { fields.value.offer_ends_at = on ? fromJalali(toJalali(Date.now() + 7 * 864e5), '23:59') : null },
})
const finalPrice = computed(() => Math.floor(fields.value.price * (100 - fields.value.discount_percent) / 100))
/** The card as the shop will show it, updated with every key. */
const card = computed<ProductCard>(() => ({
  ...fields.value, name: fields.value.name || 'نام کالا', kind: fields.value.kind || 'نوع کالا', slug: '',
  category: categories.value.find(({ slug }) => slug === fields.value.category) ?? { slug: '', name: '' },
  images: photos.value.map(({ url, is_cutout }) => ({ url, is_cutout: !!is_cutout })), final_price: finalPrice.value,
  model_url: turn.value.modelUrl, has_3d: !!turn.value.modelUrl || turn.value.spin.length > 0, rating: null, review_count: 0,
}))
const prepare = async (file: File) => {
  const ready = await preparePhoto(file, isBackgroundKept.value)
  return { file: ready.file, is_cutout: ready.isCutout }
}
</script>

<template>
  <div>
    <PanelHeading :title="id ? `${fields.kind} ${fields.name}` : 'کالای تازه'" :back="{ to: '/panel/products', label: 'کالاها' }">
      <UiButton v-if="id && stored?.is_active" :to="`/product/${stored.slug}`" tone="quiet"><UiIcon name="shop" :size="18" />دیدن در فروشگاه</UiButton>
    </PanelHeading>
    <form novalidate @submit.prevent="save">
      <div class="main">
        <PanelCard title="عکس‌ها" hint="همه خودکار هم‌اندازه می‌شوند؛ زمینهٔ سفید یا یکدست روشن پاک می‌شود.">
          <PhotoEditor v-model="photos" :prepare="prepare" hint="JPG، PNG یا WebP" first="روی کارت" />
          <PanelSwitch v-model="isBackgroundKept" label="زمینهٔ عکس بعدی پاک نشود" class="keep" />
        </PanelCard>

        <PanelCard title="معرفی">
          <div class="pair">
            <UiField v-model="fields.name" label="نام" placeholder="سنگلاخ" maxlength="80" :error="refusals.name" />
            <UiField v-model="fields.kind" label="نوع" placeholder="بوت چرمی کوهپیمایی" maxlength="80" :error="refusals.kind" />
            <label class="select">دسته<select v-model="fields.category"><option v-for="category in categories" :key="category.id" :value="category.slug">{{ category.name }}</option></select></label>
            <UiField v-model="fields.slug" label="نشانی صفحه" placeholder="trail-boot" dir="ltr" maxlength="50" :error="refusals.slug" hint="حروف انگلیسی، عدد و خط تیره" />
          </div>
          <UiField v-model="fields.summary" label="مشخصهٔ کوتاه" placeholder="زیرهٔ عاج‌دار، قلاب بند" maxlength="120" :error="refusals.summary" />
          <UiField v-model="fields.description" label="توضیح" multiline :error="refusals.description" hint="دو یا سه جمله: از چه ساخته شده و به چه کاری می‌آید." />
        </PanelCard>

        <PanelCard title="رنگ و سایز" hint="اختیاری. مشتری زیر قیمت انتخاب می‌کند و روی سفارش نوشته می‌شود."><OptionsEditor v-model="fields.options" :error="refusals.options" :has-model="!!turn.modelUrl" /></PanelCard>

        <PanelCard title="نمای سه‌بعدی" hint="اختیاری. مشتری کالا را در صفحه‌اش می‌چرخاند."><TurnEditor v-model="turn" /></PanelCard>

        <PanelCard title="جدول مشخصات" hint="همین‌ها در صفحهٔ مقایسه کنار هم می‌آیند؛ برای کالاهای مشابه عنوان یکسان بنویس."><FactsEditor v-model="fields.facts" /></PanelCard>
      </div>

      <aside>
        <PanelCard title="قیمت و موجودی" tone="tint">
          <PanelNumber v-model="fields.price" label="قیمت" unit="تومان" :error="refusals.price" />
          <PanelNumber v-model="fields.discount_percent" label="تخفیف" unit="درصد" :max="90" :error="refusals.discount_percent" :hint="fields.discount_percent ? `مشتری ${formatNumber(finalPrice)} تومان می‌پردازد.` : undefined" />
          <PanelSwitch v-if="fields.discount_percent" v-model="offer" label="تخفیف زمان دارد" hint="در بخش «تخفیف‌های این هفته» با شمارش معکوس می‌آید." />
          <PanelDate v-if="fields.discount_percent && fields.offer_ends_at" v-model="fields.offer_ends_at" label="پایان تخفیف" :error="refusals.offer_ends_at" />
          <PanelNumber v-model="fields.stock" label="موجودی" unit="عدد" :error="refusals.stock" />
          <PanelSwitch v-model="fields.is_active" label="نمایش در فروشگاه" />
        </PanelCard>
        <div class="preview">
          <h2>کارت کالا در فروشگاه</h2>
          <div inert><ProductCard :product="card" /></div>
        </div>
        <button v-if="id" type="button" class="remove" @click="remove"><UiIcon name="trash" :size="17" />پاک کردن کالا</button>
      </aside>

      <div class="save">
        <p role="status" :class="{ error: message }">{{ notice }}</p>
        <UiButton type="submit" tone="accent" :disabled="isBusy || !isChanged">{{ isBusy ? 'در حال ذخیره…' : id ? 'ذخیره' : 'ساختن کالا' }}</UiButton>
      </div>
    </form>
  </div>
</template>

<style scoped>
form { display: grid; grid-template-columns: minmax(0, 1fr) 330px; gap: 14px; align-items: start; }
.main, aside { display: grid; gap: 14px; min-width: 0; }
.main > .card, aside > .card { display: grid; gap: 18px; }
.card :deep(header) { margin-bottom: 0; }
.pair { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.select { display: grid; gap: 6px; align-content: start; font-weight: 600; font-size: 15px; }
.select select { min-height: var(--control); border: 1.5px solid var(--line); border-radius: var(--round-s); font-weight: 400; font-size: 16px; }
/* the card keeps the shapes it has in the shop */
.preview { display: grid; gap: 10px; padding: 18px; border: 2px solid var(--line); border-radius: var(--round-m); }
.preview h2 { font: 600 14px var(--text); color: var(--muted); }
.remove { justify-self: start; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; color: var(--danger); font-weight: 600; }
.remove:hover { text-decoration: underline; }
.save { position: sticky; z-index: 5; bottom: 16px; grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 10px 24px; padding-inline-end: 10px; border-radius: var(--round-m); background: var(--ink); color: #fff; --control: 44px; }
.save p { font-size: 15px; }
.save .error { color: #ffc9b8; }
.save .button:hover:enabled { background: #fff; color: var(--ink); }
@media (max-width: 1100px) { form { grid-template-columns: minmax(0, 1fr); } .preview { max-width: 330px; } }
@media (max-width: 560px) { .pair { grid-template-columns: minmax(0, 1fr); } .save { padding-inline-start: 18px; } }
</style>
