<script setup lang="ts">
import type { ProductQuery } from '~/types/shop'

const ORDERS = [['-newest', 'جدیدترین'], ['-popular', 'پرفروش‌ترین'], ['price', 'ارزان‌ترین'], ['-price', 'گران‌ترین']] as const
const FLAGS = [['on_sale', 'تخفیف‌دار'], ['weekly_offer', 'پیشنهاد این هفته'], ['has_3d', 'نمای سه‌بعدی دارد']] as const
const PRICES = [2_000_000, 5_000_000, 10_000_000, 15_000_000]

const { $shop } = useNuxtApp()
const { data: categories } = useCategories()
const { query, change } = useShopQuery()
const { data, error, status, refresh } = await useAsyncData('shop', () => $shop.products(query.value), { watch: [query] })

const category = computed(() => categories.value.find(each => each.slug === query.value.category))
const title = computed(() => (query.value.search ? `جستجوی «${query.value.search}»` : category.value?.name ?? 'فروشگاه'))
const applied = computed(() => {
  const { category: slug, search, max_price: price } = query.value
  const chips: [string, ProductQuery][] = []
  if (slug) chips.push([category.value?.name ?? slug, { category: undefined }])
  if (search) chips.push([`«${search}»`, { search: undefined }])
  if (price) chips.push([`تا ${formatNumber(price)} تومان`, { max_price: undefined }])
  for (const [flag, label] of FLAGS) if (query.value[flag]) chips.push([label, { [flag]: undefined }])
  return chips
})
async function goTo(page: number) {
  await change({ page })
  scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <div class="page">
    <PageTitle :title="title" />
    <div class="layout">
      <aside aria-label="فیلترها">
        <section>
          <h2>دسته</h2>
          <button type="button" class="nav-link" :aria-pressed="!query.category" @click="change({ category: undefined })">همه</button>
          <button v-for="each in categories" :key="each.slug" type="button" class="nav-link" :aria-pressed="each.slug === query.category" @click="change({ category: each.slug })">
            <span><UiIcon :name="gearIcon(each.slug)" :size="22" />{{ each.name }}</span><small>{{ formatNumber(each.product_count) }}</small>
          </button>
        </section>
        <section>
          <h2>قیمت</h2>
          <button v-for="price in PRICES" :key="price" type="button" class="nav-link" :aria-pressed="price === query.max_price" @click="change({ max_price: price === query.max_price ? undefined : price })">تا {{ formatNumber(price) }} تومان</button>
        </section>
        <section>
          <h2>فقط این‌ها</h2>
          <button v-for="[flag, label] in FLAGS" :key="flag" type="button" class="nav-link" :aria-pressed="!!query[flag]" @click="change({ [flag]: !query[flag] })">{{ label }}</button>
        </section>
      </aside>

      <div class="results">
        <div class="bar">
          <p role="status">{{ data ? `${formatNumber(data.count)} کالا` : '' }}</p>
          <label>مرتب‌سازی
            <select :value="query.ordering" @change="change({ ordering: ($event.target as HTMLSelectElement).value as ProductQuery['ordering'] })">
              <option v-for="[value, label] in ORDERS" :key="value" :value="value">{{ label }}</option>
            </select>
          </label>
        </div>
        <ul v-if="applied.length" class="chips">
          <li v-for="[label, undo] in applied" :key="label"><button type="button" :aria-label="`برداشتن فیلتر ${label}`" @click="change(undo)">{{ label }}<UiIcon name="close" :size="16" /></button></li>
          <li v-if="applied.length > 1"><NuxtLink class="link" to="/shop">پاک کردن همه</NuxtLink></li>
        </ul>

        <UiNotice v-if="error" icon="warning" title="محصولات بارگذاری نشد" text="اتصال را بررسی کن و دوباره امتحان کن."><UiButton @click="refresh()">دوباره</UiButton></UiNotice>
        <UiNotice v-else-if="data && !data.count" icon="binoculars" title="با این فیلترها چیزی پیدا نشد" text="یکی از فیلترها را بردار یا واژهٔ دیگری جستجو کن."><UiButton to="/shop">دیدن همهٔ کالاها</UiButton></UiNotice>
        <ProductGrid v-else-if="data" :products="data.results" :class="{ busy: status === 'pending' }" />

        <nav v-if="data && data.pages > 1" class="pages" aria-label="صفحه‌های نتیجه">
          <button v-for="page in data.pages" :key="page" type="button" :aria-label="`صفحهٔ ${formatNumber(page)}`" :aria-current="page === data.page ? 'page' : undefined" @click="goTo(page)">{{ formatNumber(page) }}</button>
        </nav>
      </div>
    </div>
  </div>
</template>

<style scoped>
.layout { display: grid; grid-template-columns: clamp(106px, 60px + 11.7vw, 220px) minmax(0, 1fr); gap: max(12px, 44 * var(--u)); align-items: start; }
aside { display: grid; gap: calc(26 * var(--f)); }
aside section { display: grid; gap: 2px; }
h2 { margin-bottom: 4px; font: 700 var(--size-m)/1.6 var(--text); }
aside h2 { padding-inline: max(6px, 14 * var(--u)); }
aside button { width: 100%; justify-content: space-between; gap: 4px; padding-inline: max(6px, 14 * var(--u)); line-height: 1.5; white-space: normal; }
aside button span { display: inline-flex; align-items: center; gap: max(5px, 10 * var(--u)); }
small { font-size: var(--size-s); opacity: 0.8; }
.results { --most: 4; }
.bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; margin-bottom: 18px; }
.bar p { color: var(--muted); }
.bar label { margin-inline-start: auto; display: flex; align-items: center; gap: calc(10 * var(--f)); font-size: var(--size-m); }
select { min-height: var(--control); border: 1px solid var(--edge-field); border-radius: var(--round-control); font-size: var(--size-m); }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
.chips button { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding-inline: 16px 12px; border-radius: var(--round-control); background: var(--tint); font-size: var(--size-s); }
@media (hover: hover) { .chips button:hover { background: var(--tint-deep); } }
.chips a { margin-inline: 0; font-size: var(--size-s); }
.busy { opacity: 0.5; }
.pages { display: flex; justify-content: center; gap: 8px; margin-top: 34px; }
.pages button { width: var(--control); height: var(--control); border-radius: var(--round-control); background: var(--surface); }
@media (hover: hover) { .pages button:hover { background: var(--tint); } }
.pages [aria-current], .pages [aria-current]:hover { background: var(--brand); color: #fff; }
</style>
