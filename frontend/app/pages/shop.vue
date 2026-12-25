<script setup lang="ts">
import { SlidersHorizontal, X } from '@lucide/vue'
import type { ProductQuery } from '~/types/shop'

const ORDERS = [['-newest', 'جدیدترین'], ['-popular', 'پرفروش‌ترین'], ['price', 'ارزان‌ترین'], ['-price', 'گران‌ترین']] as const
const FLAGS = [['on_sale', 'تخفیف‌دار'], ['weekly_offer', 'پیشنهاد این هفته'], ['has_model', 'نمای سه‌بعدی دارد']] as const
const PRICES = [2_000_000, 5_000_000, 10_000_000, 15_000_000]

const { $shop } = useNuxtApp()
const { data: categories } = useCategories()
const { query, change } = useShopQuery()
const { data, error, status, refresh } = await useAsyncData('shop', () => $shop.products(query.value), { watch: [query] })

const isOpen = ref(false)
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
      <aside :class="{ open: isOpen }" aria-label="فیلترها">
        <section>
          <h2>دسته</h2>
          <button type="button" :aria-pressed="!query.category" @click="change({ category: undefined })">همه</button>
          <button v-for="each in categories" :key="each.slug" type="button" :aria-pressed="each.slug === query.category" @click="change({ category: each.slug })">
            {{ each.name }}<small>{{ formatNumber(each.product_count) }}</small>
          </button>
        </section>
        <section>
          <h2>قیمت</h2>
          <button v-for="price in PRICES" :key="price" type="button" :aria-pressed="price === query.max_price" @click="change({ max_price: price === query.max_price ? undefined : price })">تا {{ formatNumber(price) }} تومان</button>
        </section>
        <section>
          <h2>فقط این‌ها</h2>
          <button v-for="[flag, label] in FLAGS" :key="flag" type="button" :aria-pressed="!!query[flag]" @click="change({ [flag]: !query[flag] })">{{ label }}</button>
        </section>
      </aside>

      <div class="results">
        <div class="bar">
          <button type="button" class="toggle" :aria-expanded="isOpen" @click="isOpen = !isOpen"><SlidersHorizontal :size="18" />فیلترها</button>
          <p role="status">{{ data ? `${formatNumber(data.count)} کالا` : '' }}</p>
          <label>مرتب‌سازی
            <select :value="query.ordering" @change="change({ ordering: ($event.target as HTMLSelectElement).value as ProductQuery['ordering'] })">
              <option v-for="[value, label] in ORDERS" :key="value" :value="value">{{ label }}</option>
            </select>
          </label>
        </div>
        <ul v-if="applied.length" class="chips">
          <li v-for="[label, undo] in applied" :key="label"><button type="button" :aria-label="`برداشتن فیلتر ${label}`" @click="change(undo)">{{ label }}<X :size="16" /></button></li>
          <li v-if="applied.length > 1"><NuxtLink to="/shop">پاک کردن همه</NuxtLink></li>
        </ul>

        <UiNotice v-if="error" title="محصولات بارگذاری نشد" text="اتصال را بررسی کن و دوباره امتحان کن."><UiButton @click="refresh()">دوباره</UiButton></UiNotice>
        <UiNotice v-else-if="data && !data.count" title="با این فیلترها چیزی پیدا نشد" text="یکی از فیلترها را بردار یا واژهٔ دیگری جستجو کن."><UiButton to="/shop">دیدن همهٔ کالاها</UiButton></UiNotice>
        <ProductGrid v-else-if="data" :products="data.results" :class="{ busy: status === 'pending' }" />

        <nav v-if="data && data.pages > 1" class="pages" aria-label="صفحه‌های نتیجه">
          <button v-for="page in data.pages" :key="page" type="button" :aria-label="`صفحهٔ ${formatNumber(page)}`" :aria-current="page === data.page ? 'page' : undefined" @click="goTo(page)">{{ formatNumber(page) }}</button>
        </nav>
      </div>
    </div>
  </div>
</template>

<style scoped>
.layout { display: grid; grid-template-columns: 250px minmax(0, 1fr); gap: 34px; align-items: start; }
aside { display: grid; gap: 22px; padding: 22px 16px; border-radius: var(--round-l); background: var(--surface); }
aside section { display: grid; gap: 2px; }
h2 { font: 700 16px/1.6 var(--text); padding-inline: 12px; }
aside button { display: flex; align-items: center; justify-content: space-between; min-height: 44px; padding-inline: 12px; border-radius: 12px; text-align: start; font-size: 15px; }
aside button:hover { background: var(--tint); }
aside [aria-pressed='true'] { background: var(--brand); color: #fff; font-weight: 600; }
small { font-size: 13px; opacity: 0.8; }
.bar { display: flex; align-items: center; gap: 16px; margin-bottom: 18px; }
.bar p { color: var(--muted); }
.bar label { margin-inline-start: auto; display: flex; align-items: center; gap: 10px; font-size: 15px; }
select { min-height: 46px; padding-inline: 14px; border: 1.5px solid var(--line); border-radius: 99px; background: #fff; font-size: 16px; }
.toggle { display: none; align-items: center; gap: 8px; min-height: 46px; padding-inline: 18px; border-radius: 99px; background: var(--tint); font-weight: 600; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
.chips button { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding-inline: 16px 12px; border-radius: 99px; background: var(--tint); font-size: 14px; }
.chips button:hover { background: var(--accent); }
.chips a { display: inline-flex; align-items: center; min-height: 44px; padding-inline: 10px; font-size: 14px; text-decoration: underline; }
.busy { opacity: 0.5; }
.pages { display: flex; justify-content: center; gap: 8px; margin-top: 34px; }
.pages button { width: 46px; height: 46px; border-radius: 50%; background: var(--surface); }
.pages button:hover { background: var(--tint); }
.pages [aria-current] { background: var(--ink); color: #fff; }
@media (max-width: 900px) {
  .layout { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  aside { display: none; }
  aside.open { display: grid; }
  .toggle { display: inline-flex; }
}
@media (max-width: 480px) { .bar p { display: none; } }
</style>
