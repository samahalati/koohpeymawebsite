<script setup lang="ts">
import type { Choice } from '~/types/shop'

const { $shop } = useNuxtApp()
const slug = String(useRoute().params.slug)
const { data: product, refresh } = await usePageData(`product-${slug}`, () => $shop.product(slug))

const { data: related } = await useAsyncData(`related-${slug}`, async () => {
  const lists = await Promise.all([$shop.products({ category: product.value.category.slug, page_size: 8 }), $shop.products({ ordering: '-popular', page_size: 8 })])
  // a small category is filled up with what sells best
  const others = new Map(lists.flatMap(list => list.results).filter(each => each.slug !== slug).map(each => [each.slug, each]))
  return [...others.values()].slice(0, 8)
}, { default: () => [] })

const quantity = ref(1), missing = ref('')
const colors = computed(() => optionsOf(product.value, 'color'))
const choice = ref<Choice>({ color: colors.value.find(({ in_stock }) => in_stock)?.label ?? '', size: '' })
const place = computed(() => Math.max(0, colors.value.findIndex(({ label }) => label === choice.value.color)))
watch(choice, () => { missing.value = '' })
function put() {
  if (!isOffered(product.value, choice.value)) return void (missing.value = 'سایز را انتخاب کن')
  void buy(quantity.value, choice.value)
}
const { isSaved, isCompared, isBuying, toggleSaved, toggleCompare, buy } = useProductActions(() => product.value!)
function showReviews() {
  document.getElementById('reviews')?.scrollIntoView()
}
useHead({ title: () => `${product.value.kind} ${product.value.name} | سامیت تریل`, meta: [{ name: 'description', content: () => product.value.summary }] })
</script>

<template>
  <div class="page">
    <nav class="crumbs" aria-label="مسیر">
      <NuxtLink to="/shop">فروشگاه</NuxtLink><span aria-hidden="true">/</span>
      <NuxtLink :to="`/shop?category=${product.category.slug}`">{{ product.category.name }}</NuxtLink>
    </nav>
    <div class="top">
      <ProductGallery :product="product" :color="place" />
      <div class="info">
        <h1>{{ product.kind }} {{ product.name }}</h1>
        <p class="summary">{{ product.summary }}</p>
        <a v-if="product.review_count" href="#reviews" class="rating" @click.prevent="showReviews"><UiRating :rating="product.rating" />{{ formatNumber(product.review_count) }} نظر</a>
        <!-- what it costs, how much is off and until when stand together, before the choice -->
        <div class="deal">
          <div class="cost">
            <UiPrice :price="product.price" :final-price="product.final_price" />
            <span v-if="product.discount_percent" class="discount">٪{{ formatCount(product.discount_percent) }} تخفیف</span>
          </div>
          <UiTimeLeft v-if="product.offer_ends_at" :until="product.offer_ends_at" />
        </div>
        <ProductOptions v-if="product.options.length" v-model="choice" :product="product" :missing="missing" />
        <div v-if="product.stock" class="buy">
          <UiQuantity :value="quantity" :max="Math.min(product.stock, 20)" :name="product.name" @change="quantity = $event" />
          <UiButton :busy="isBuying" wait="در حال افزودن…" @click="put">افزودن به سبد</UiButton>
        </div>
        <p v-else class="gone">فعلاً موجود نیست. نشانش کن تا بعداً راحت پیدایش کنی.</p>
        <p v-if="product.stock && product.stock <= 5" class="few">فقط {{ formatNumber(product.stock) }} عدد مانده</p>
        <div class="marks">
          <button type="button" :aria-pressed="isSaved" @click="toggleSaved"><UiIcon name="heart" :size="20" :filled="isSaved" />{{ isSaved ? 'نشان شده' : 'نشان کردن' }}</button>
          <button type="button" :aria-pressed="isCompared" @click="toggleCompare"><UiIcon name="compare" :size="20" :filled="isCompared" />{{ isCompared ? 'برداشتن از مقایسه' : 'گذاشتن در مقایسه' }}</button>
          <NuxtLink v-if="isCompared" to="/compare">دیدن جدول مقایسه</NuxtLink>
        </div>
        <p class="shipping"><UiIcon name="truck" :size="20" />هزینهٔ ارسال و جمع نهایی را پیش از پرداخت می‌بینی.</p>
      </div>
    </div>

    <div class="details">
      <section>
        <h2>دربارهٔ این کالا</h2>
        <p>{{ product.description }}</p>
      </section>
      <section>
        <h2>مشخصات</h2>
        <dl><div v-for="{ label, value } in product.facts" :key="label"><dt>{{ label }}</dt><dd>{{ value }}</dd></div></dl>
      </section>
    </div>
    <ProductReviews id="reviews" :slug="product.slug" @added="refresh()" />
    <section v-if="related.length" class="section">
      <h2>کالاهای دیگر</h2>
      <UiCarousel :items="related" label="کالاهای دیگر"><template #default="{ item }"><ProductCard :product="item" /></template></UiCarousel>
    </section>
  </div>
</template>

<style scoped>
.crumbs { display: flex; align-items: center; gap: 8px; padding-block: 8px; font-size: var(--size-s); color: var(--muted); }
.crumbs a { display: inline-flex; align-items: center; min-height: 36px; }
@media (hover: hover) { .crumbs a:hover { color: var(--brand); } }
.top { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: clamp(12px, 3vw, 44px); align-items: start; }
.info { display: grid; gap: calc(12 * var(--f)); justify-items: start; }
h1 { font-size: var(--size-title); }
h2 { font-size: var(--size-l); margin-bottom: 8px; }
.summary, .details p { color: var(--muted); max-width: 64ch; }
.rating { display: flex; align-items: center; gap: 8px; min-height: 44px; font-size: var(--size-m); }
.deal { display: grid; gap: 4px; justify-items: start; }
.cost { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 16px; }
.cost :deep(b) { font-size: var(--size-xl); }
.cost :deep(s) { font-size: var(--size-m); }
.discount { padding: 1px 8px; border-radius: var(--round-s); background: var(--accent); color: var(--on-accent); font-weight: 700; font-size: var(--size-s); }
.buy { display: flex; flex-wrap: wrap; align-items: center; gap: calc(12 * var(--f)); }
.few { color: var(--accent-ink); font-weight: 600; }
.gone { padding: calc(12 * var(--f)) calc(20 * var(--f)); border-radius: var(--round-s); background: var(--surface); }
.marks { display: flex; flex-wrap: wrap; gap: 4px 8px; }
.marks > * { white-space: nowrap; display: inline-flex; align-items: center; gap: 8px; min-height: 36px; padding-inline: 0 12px; border-radius: var(--round-control); color: var(--muted); font-size: var(--size-m); font-weight: 500; }
@media (hover: hover) { .marks > *:hover { color: var(--ink); } }
.marks a { color: var(--brand); }
.shipping { display: flex; align-items: center; gap: 8px; font-size: var(--size-m); color: var(--muted); }
.details { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(12px, 4vw, 64px); margin-top: max(24px, 36 * var(--u)); }
dl div { display: grid; grid-template-columns: 1fr 2fr; gap: max(4px, 16 * var(--u)); padding-block: 8px; border-top: 1px solid var(--line); }
dt { color: var(--muted); }
dd { font-weight: 600; }
</style>
