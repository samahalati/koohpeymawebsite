<script setup lang="ts">
import type { ProductListQuery, ProductRow, ProductState } from '~/types/panel'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp()
const { query, data, isBusy, error, refresh, change } = usePanelList<ProductRow>('products', ['state', 'category'], asked => $panel.products(asked as ProductListQuery))
const { data: categories } = useAsyncData('panel-categories', () => $panel.categories(), { default: () => [] })
const STATES = [
  { value: 'active', label: 'در فروشگاه' }, { value: 'low', label: 'رو به اتمام' },
  { value: 'on_sale', label: 'تخفیف‌دار' }, { value: 'hidden', label: 'پنهان' },
] as const
const state = computed(() => query.value.state as ProductState | undefined)
const category = computed(() => query.value.category as string | undefined)
const stockOf = ({ stock }: ProductRow) => (stock ? `${formatNumber(stock)} در انبار` : 'تمام شد')
</script>

<template>
  <div>
    <PanelHeading title="کالاها"><UiButton to="/panel/products/new"><UiIcon name="plus" :size="18" />کالای تازه</UiButton></PanelHeading>
    <UiFilters :count="data ? `${formatNumber(data.count)} کالا` : ''" :is-filtered="!!(query.state || query.category)" @clear="change({ state: undefined, category: undefined })">
      <PanelSearch :value="query.search as string" label="نام یا نوع کالا" @search="change({ search: $event })" />
      <UiPick label="وضعیت" all="همهٔ وضعیت‌ها" :options="STATES" :chosen="state" @pick="change({ state: $event })" />
      <UiPick label="دسته" all="همهٔ دسته‌ها" :options="categories.map(category => ({ value: category.slug, label: category.name, icon: gearIcon(category) }))" :chosen="category" @pick="change({ category: $event })" />
    </UiFilters>
    <PanelTiles v-slot="{ row }" :page="data" :row-key="row => row.id" label="کالاها" :most="5" :least="130" :is-busy="isBusy" :error="error" @turn="change({ page: $event })" @retry="refresh()">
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
article { position: relative; min-width: 0; padding: 8px 8px 12px; border-radius: var(--round-l); background: var(--surface); }
@media (hover: hover) { article:hover { background: var(--tint); } }
.stand { position: relative; height: max(104px, 172 * var(--u)); padding: calc(16 * var(--u)); border-radius: var(--round-s); background: var(--white); }
.stand img { width: 100%; height: 100%; object-fit: contain; }
.hidden .stand img { opacity: 0.35; }
.discount { position: absolute; top: 10px; right: 10px; padding: 0 8px; border-radius: var(--round-s); background: var(--accent); color: var(--on-accent); font-weight: 700; font-size: var(--size-s); line-height: 24px; }
.turns { position: absolute; top: 10px; left: 10px; }
.off { position: absolute; inset: auto 10px 10px auto; display: inline-flex; align-items: center; gap: 4px; font-size: var(--size-s); font-weight: 700; }
h2, p, .price, footer { padding-inline: 4px; }
h2 { margin-top: 8px; display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow-wrap: anywhere; }
h2 a::after { content: ''; position: absolute; inset: 0; border-radius: var(--round-l); }
p { font-size: var(--size-s); color: var(--muted); }
.price { display: block; margin-block: 4px; font-size: var(--size-l); }
footer { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 8px; font-size: var(--size-s); color: var(--muted); }
.few { font-weight: 700; color: var(--accent-ink); }
</style>
