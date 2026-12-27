<script setup lang="ts">
type Flag = 'on_sale' | 'weekly_offer' | 'has_3d'
const ORDERS = [{ value: '-popular', label: 'پرفروش‌ترین' }, { value: 'price', label: 'ارزان‌ترین' }, { value: '-price', label: 'گران‌ترین' }] as const
const FLAGS: { value: Flag, label: string }[] = [{ value: 'on_sale', label: 'تخفیف‌دار' }, { value: 'weekly_offer', label: 'پیشنهاد این هفته' }, { value: 'has_3d', label: 'نمای سه‌بعدی' }]
const PRICE_STEP = 100_000

const { $shop } = useNuxtApp()
const { data: categories } = useCategories()
const { query, change } = useShopQuery()
const { data: prices } = useAsyncData('price-range', () => $shop.priceRange())
const ends = computed(() => (prices.value?.highest ? roundEnds(prices.value.lowest, prices.value.highest, PRICE_STEP) : undefined))
const { data, error, status, refresh } = await useAsyncData('shop', () => $shop.products(query.value), { watch: [query] })

const title = computed(() => (query.value.search ? `جستجوی «${query.value.search}»` : categories.value.find(({ slug }) => slug === query.value.category)?.name ?? 'فروشگاه'))
const kinds = computed(() => categories.value.map(category => ({ value: category.slug, label: category.name, note: formatNumber(category.product_count), icon: gearIcon(category) })))
const flags = computed(() => FLAGS.filter(({ value }) => query.value[value]).map(({ value }) => value))
const isFiltered = computed(() => !!(query.value.category || query.value.min_price || query.value.max_price || flags.value.length))
const NO_FLAGS = { on_sale: undefined, weekly_offer: undefined, has_3d: undefined }
const pickFlag = (flag?: Flag) => change(flag ? { [flag]: !query.value[flag] } : NO_FLAGS)
const clear = () => change({ category: undefined, min_price: undefined, max_price: undefined, ...NO_FLAGS })
async function goTo(page: number) {
  await change({ page })
  scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <div class="page">
    <PageTitle :title="title" />
    <UiFilters :count="data ? `${formatNumber(data.count)} کالا` : ''" :is-filtered="isFiltered" @clear="clear">
      <UiPick label="دسته" all="همهٔ دسته‌ها" :options="kinds" :chosen="query.category" @pick="change({ category: $event })" />
      <UiRange v-if="ends" label="قیمت" :min="ends.min" :max="ends.max" :step="PRICE_STEP" :chosen="{ from: query.min_price, to: query.max_price }" @pick="change({ min_price: $event.from, max_price: $event.to })" />
      <UiPick label="ویژگی" all="همه" :options="FLAGS" :chosen="flags" multiple @pick="pickFlag" />
      <template #end><UiPick label="مرتب‌سازی" all="جدیدترین" :options="ORDERS" :chosen="query.ordering" @pick="change({ ordering: $event })" /></template>
    </UiFilters>

    <UiNotice v-if="error" icon="warning" title="محصولات بارگذاری نشد" text="اتصال را بررسی کن و دوباره امتحان کن."><UiButton @click="refresh()">دوباره</UiButton></UiNotice>
    <UiNotice v-else-if="data && !data.count" icon="binoculars" title="چیزی پیدا نشد" text="یکی از فیلترها را بردار یا واژهٔ دیگری جستجو کن."><UiButton to="/shop">دیدن همهٔ کالاها</UiButton></UiNotice>
    <template v-else-if="data">
      <h2 class="visually-hidden">کالاها</h2>
      <ProductGrid :products="data.results" class="results" :class="{ busy: status === 'pending' }" />
    </template>

    <nav v-if="data && data.pages > 1" class="pages" aria-label="صفحه‌های نتیجه">
      <button v-for="page in data.pages" :key="page" type="button" :aria-label="`صفحهٔ ${formatNumber(page)}`" :aria-current="page === data.page ? 'page' : undefined" @click="goTo(page)">{{ formatNumber(page) }}</button>
    </nav>
  </div>
</template>

<style scoped>
.results { --most: 6; }
.busy { opacity: 0.5; }
.pages { display: flex; justify-content: center; gap: 8px; margin-top: 34px; }
.pages button { width: var(--control); height: var(--control); border-radius: var(--round-control); background: var(--surface); }
@media (hover: hover) { .pages button:hover { background: var(--tint); } }
.pages [aria-current], .pages [aria-current]:hover { background: var(--brand); color: #fff; }
</style>
