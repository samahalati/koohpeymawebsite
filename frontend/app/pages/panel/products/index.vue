<script setup lang="ts">
import type { ProductListQuery, ProductRow, ProductState } from '~/types/panel'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp()
const { query, data, isBusy, error, refresh, change } = usePanelList<ProductRow>('products', ['state', 'category'], asked => $panel.products(asked as ProductListQuery))
const { data: categories } = useAsyncData('panel-categories', () => $panel.categories(), { default: () => [] })
const STATES = [
  { value: undefined, label: 'همه' }, { value: 'active', label: 'در فروشگاه' }, { value: 'low', label: 'رو به اتمام' },
  { value: 'on_sale', label: 'تخفیف‌دار' }, { value: 'hidden', label: 'پنهان' },
] as const
const state = computed({ get: () => query.value.state as ProductState | undefined, set: value => void change({ state: value }) })
const stockOf = ({ stock }: ProductRow) => (stock ? `${formatNumber(stock)} در انبار` : 'تمام شد')
</script>

<template>
  <div>
    <PanelHeading title="کالاها"><UiButton to="/panel/products/new"><UiIcon name="plus" :size="18" />کالای تازه</UiButton></PanelHeading>
    <div class="filters">
      <PanelSegments v-model="state" :options="STATES" label="وضعیت کالا" />
      <select :value="query.category ?? ''" aria-label="دسته" @change="change({ category: ($event.target as HTMLSelectElement).value })">
        <option value="">همهٔ دسته‌ها</option>
        <option v-for="category in categories" :key="category.id" :value="category.slug">{{ category.name }}</option>
      </select>
      <PanelSearch :value="query.search as string" label="نام یا نوع کالا" @search="change({ search: $event })" />
    </div>
    <PanelTiles v-slot="{ row }" :page="data" :row-key="row => row.id" label="کالاها" :size="210" :is-busy="isBusy" :error="error" @turn="change({ page: $event })" @retry="refresh()">
      <article :class="{ hidden: !row.is_active }">
        <div class="stand">
          <img v-if="row.image" :src="assetUrl(row.image)" alt="" loading="lazy">
          <span v-if="row.discount_percent" class="discount">٪{{ formatCount(row.discount_percent) }}</span>
          <UiIcon v-if="row.has_3d" name="turn" :size="22" class="turns" role="img" aria-label="نمای سه‌بعدی دارد" />
          <span v-if="!row.is_active" class="off"><UiIcon name="hidden" :size="18" />پنهان</span>
        </div>
        <h2><NuxtLink :to="`/panel/products/${row.id}`">{{ row.name }}</NuxtLink></h2>
        <p>{{ row.kind }}</p>
        <b class="price">{{ formatNumber(row.final_price) }}</b>
        <footer><span class="stock" :class="{ few: row.stock <= 5 }">{{ stockOf(row) }}</span><span>{{ formatNumber(row.sold_count) }} فروخته</span></footer>
      </article>
    </PanelTiles>
    <template v-if="data && !data.count">
      <UiNotice v-if="query.search || query.state || query.category" icon="binoculars" title="کالایی با این مشخصات نیست"><UiButton to="/panel/products">دیدن همهٔ کالاها</UiButton></UiNotice>
      <UiNotice v-else icon="packs" title="هنوز کالایی نداری"><UiButton to="/panel/products/new">افزودن اولین کالا</UiButton></UiNotice>
    </template>
  </div>
</template>

<style scoped>
.filters { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 16px; }
.filters .search { margin-inline-start: auto; }
select { min-height: 44px; border: 1px solid var(--edge-field); border-radius: var(--round-control); font-size: var(--size-m); }
article { position: relative; min-width: 0; padding: 10px 10px 14px; border-radius: var(--round-l); background: var(--surface); }
@media (hover: hover) { article:hover { background: var(--tint); } }
.stand { position: relative; height: 172px; padding: 16px; border-radius: var(--round-s); background: #fff; }
.stand img { width: 100%; height: 100%; object-fit: contain; }
.hidden .stand img { opacity: 0.35; }
.discount { position: absolute; top: 10px; right: 10px; padding: 0 7px; border-radius: var(--round-s); background: var(--accent); font-weight: 700; font-size: var(--size-s); line-height: 24px; }
.turns { position: absolute; top: 10px; left: 10px; }
.off { position: absolute; inset: auto 10px 10px auto; display: inline-flex; align-items: center; gap: 6px; font-size: var(--size-s); font-weight: 700; }
h2, p, .price, footer { padding-inline: 6px; }
h2 { margin-top: 10px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
h2 a::after { content: ''; position: absolute; inset: 0; border-radius: var(--round-l); }
p { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: var(--size-s); color: var(--muted); }
.price { display: block; margin-block: 6px; font-size: var(--size-l); }
footer { display: flex; justify-content: space-between; gap: 8px; font-size: var(--size-s); color: var(--muted); }
.few { font-weight: 700; color: var(--accent-ink); }
@media (max-width: 760px) { .filters .search { flex-basis: 100%; max-width: none; } }
</style>
