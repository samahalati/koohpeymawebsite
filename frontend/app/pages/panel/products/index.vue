<script setup lang="ts">
import { EyeOff, Plus, Rotate3d } from '@lucide/vue'
import type { ProductListQuery, ProductRow, ProductState } from '~/types/panel'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp()
const { query, data, isBusy, error, refresh, change } = usePanelList<ProductRow>('products', ['state', 'category'], asked => $panel.products(asked as ProductListQuery))
const { data: categories } = useAsyncData('panel-categories', () => $panel.categories(), { default: () => [] })
const STATES = [
  { value: undefined, label: 'همه' }, { value: 'active', label: 'در فروشگاه' }, { value: 'low', label: 'رو به اتمام' },
  { value: 'on_sale', label: 'تخفیف‌دار' }, { value: 'hidden', label: 'پنهان' },
] as const
const COLUMNS = [
  { name: 'product', label: 'کالا' }, { name: 'category', label: 'دسته' }, { name: 'stock', label: 'موجودی', end: true },
  { name: 'sold', label: 'فروخته', end: true }, { name: 'price', label: 'قیمت (تومان)', end: true },
]
const state = computed({ get: () => query.value.state as ProductState | undefined, set: value => void change({ state: value }) })
</script>

<template>
  <div>
    <PanelHeading title="کالاها"><UiButton to="/panel/products/new" tone="brand"><Plus :size="18" />کالای تازه</UiButton></PanelHeading>
    <div class="filters">
      <PanelSegments v-model="state" :options="STATES" label="وضعیت کالا" />
      <select :value="query.category ?? ''" aria-label="دسته" @change="change({ category: ($event.target as HTMLSelectElement).value })">
        <option value="">همهٔ دسته‌ها</option>
        <option v-for="category in categories" :key="category.id" :value="category.slug">{{ category.name }}</option>
      </select>
      <PanelSearch :value="query.search as string" label="نام یا نوع کالا" @search="change({ search: $event })" />
    </div>
    <PanelTable :columns="COLUMNS" :row-key="row => row.id" caption="کالاها" :page="data" :is-busy="isBusy" :error="error" :to="row => `/panel/products/${row.id}`" @turn="change({ page: $event })" @retry="refresh()">
      <template #product="{ row }">
        <NuxtLink :to="`/panel/products/${row.id}`" class="product" :class="{ hidden: !row.is_active }">
          <img v-if="row.image" :src="assetUrl(row.image)" alt="" loading="lazy"><span v-else class="blank" />
          <span><b>{{ row.name }}</b><small>{{ row.kind }}</small></span>
          <Rotate3d v-if="row.has_3d" :size="19" class="turns" role="img" aria-label="نمای سه‌بعدی دارد" />
          <span v-if="!row.is_active" class="off"><EyeOff :size="15" aria-hidden="true" />پنهان</span>
        </NuxtLink>
      </template>
      <template #category="{ row }">{{ row.category }}</template>
      <template #stock="{ row }"><span :class="{ few: row.stock <= 5 }">{{ row.stock ? formatNumber(row.stock) : 'تمام شد' }}</span></template>
      <template #sold="{ row }">{{ formatNumber(row.sold_count) }}</template>
      <template #price="{ row }"><b>{{ formatNumber(row.final_price) }}</b><small v-if="row.discount_percent" class="discount">٪{{ formatCount(row.discount_percent) }} تخفیف</small></template>
      <template #empty>
        <UiNotice v-if="query.search || query.state || query.category" title="کالایی با این مشخصات نیست"><UiButton to="/panel/products">دیدن همهٔ کالاها</UiButton></UiNotice>
        <UiNotice v-else title="هنوز کالایی نداری"><UiButton to="/panel/products/new">افزودن اولین کالا</UiButton></UiNotice>
      </template>
    </PanelTable>
  </div>
</template>

<style scoped>
.filters { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; }
.filters .search { margin-inline-start: auto; }
select { min-height: 48px; border: 0; border-radius: 99px; font-size: 15px; }
.product { display: flex; align-items: center; gap: 14px; min-width: 0; }
.product img, .blank { width: 58px; height: 58px; flex: none; object-fit: contain; border-radius: 14px; background: var(--surface); padding: 4px; }
.product b { display: block; }
.product:hover b { color: var(--brand); }
.hidden img, .hidden > span:not(.off) { opacity: 0.5; }
small { display: block; font-size: 13px; color: var(--muted); }
.turns { color: var(--brand); }
.off { display: inline-flex; align-items: center; gap: 6px; padding: 2px 12px; border-radius: 99px; background: var(--surface); font-size: 13px; color: var(--muted); }
.few { font-weight: 700; color: var(--accent-ink); }
.discount { color: var(--accent-ink); }
</style>
