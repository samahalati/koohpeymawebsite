<script setup lang="ts">
import type { OrderRow, Period, TopProduct, WaitingOrder } from '~/types/panel'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp()
const PERIODS = [{ value: 7, label: '۷ روز' }, { value: 30, label: '۳۰ روز' }, { value: 90, label: '۹۰ روز' }] as const
const days = ref<Period>(30)
const { data, error, status, refresh } = useAsyncData('panel-dashboard', () => $panel.dashboard(days.value), { watch: [days] })

const today = Date.now(), LATE = 2 * 864e5
const isLate = ({ paid_at }: WaitingOrder) => today - Date.parse(paid_at) >= LATE
const open = computed(() => (data.value
  ? [
      { count: data.value.todo.to_ship, thing: 'سفارش', state: 'باید فرستاده شود', to: '/panel/orders?status=paid' },
      { count: data.value.todo.messages, thing: 'پیام', state: 'جواب می‌خواهد', to: '/panel/messages?state=open' },
      { count: data.value.todo.low_stock, thing: 'کالا', state: 'رو به اتمام است', to: '/panel/products?state=low' },
    ].filter(({ count }) => count)
  : []))

const WAITING = [
  { name: 'who', label: 'خریدار' }, { name: 'items', label: 'کالاها' }, { name: 'wait', label: 'منتظر مانده' }, { name: 'total', label: 'مبلغ (تومان)', figure: true },
]
const LATEST = [
  { name: 'who', label: 'خریدار' }, { name: 'when', label: 'زمان' }, { name: 'status', label: 'وضعیت' }, { name: 'total', label: 'مبلغ (تومان)', figure: true },
]
const TOP = [{ name: 'product', label: 'کالا' }, { name: 'quantity', label: 'تعداد', figure: true }, { name: 'sales', label: 'فروش (تومان)', figure: true }]
const orderPage = ({ code }: OrderRow | WaitingOrder) => `/panel/orders/${code}`
const productPage = ({ id }: Pick<TopProduct, 'id'>) => `/panel/products/${id}`
const describe = ({ items }: WaitingOrder) => items.map(({ name, quantity }) => (quantity > 1 ? `${formatNumber(quantity)} × ${name}` : name)).join('، ')
</script>

<template>
  <div>
    <header class="today">
      <h1>{{ formatWeekday(today) }} {{ formatShortDate(today) }}</h1>
      <p v-if="open.length"><template v-for="(each, i) in open" :key="each.thing"><template v-if="i">{{ i === open.length - 1 ? ' و ' : '، ' }}</template><NuxtLink :to="each.to">{{ formatNumber(each.count) }} {{ each.thing }}</NuxtLink> {{ each.state }}</template>.</p>
      <p v-else-if="data">کار عقب‌مانده‌ای نداری.</p>
    </header>
    <UiNotice v-if="error" title="آمار باز نشد" :text="error.message"><UiButton @click="refresh()">دوباره</UiButton></UiNotice>
    <p v-else-if="!data" role="status">در حال آوردن…</p>
    <div v-else class="desk" :class="{ busy: status === 'pending' }">
      <PanelCard class="wide waiting" title="باید فرستاده شود">
        <template #tools><NuxtLink v-if="data.todo.to_ship > data.waiting.length" to="/panel/orders?status=paid" class="more">هر {{ formatNumber(data.todo.to_ship) }} سفارش</NuxtLink></template>
        <PanelRows v-if="data.waiting.length" :columns="WAITING" :rows="data.waiting" :row-key="row => row.code" caption="سفارش‌های پرداخت‌شده‌ای که هنوز فرستاده نشده‌اند، قدیمی‌ترین اول" :to="orderPage">
          <template #who="{ row }"><NuxtLink :to="orderPage(row)"><b>{{ row.full_name }}</b></NuxtLink> <span class="quiet">{{ row.city }}</span></template>
          <template #items="{ row }"><span class="goods"><ProductThumb v-for="item in row.items.slice(0, 3)" :key="item.name" :image="item.image" /><span class="names">{{ describe(row) }}</span></span></template>
          <template #wait="{ row }"><span :class="{ late: isLate(row) }">{{ formatWait(row.paid_at) }}</span></template>
          <template #total="{ row }">{{ formatNumber(row.total) }}</template>
        </PanelRows>
        <p v-else class="quiet">همهٔ سفارش‌های پرداخت‌شده فرستاده شده‌اند.</p>
      </PanelCard>

      <PanelCard class="narrow" title="رو به اتمام">
        <template #tools><NuxtLink v-if="data.todo.low_stock > data.low_stock.length" to="/panel/products?state=low" class="more">هر {{ formatNumber(data.todo.low_stock) }} کالا</NuxtLink></template>
        <ul v-if="data.low_stock.length" class="low">
          <li v-for="product in data.low_stock" :key="product.id">
            <NuxtLink :to="productPage(product)"><ProductThumb :image="product.image" /><span class="names">{{ product.kind }} {{ product.name }}</span><b :class="{ out: !product.stock }">{{ product.stock ? `${formatNumber(product.stock)} عدد` : 'تمام شد' }}</b></NuxtLink>
          </li>
        </ul>
        <p v-else class="quiet">از هر کالا بیشتر از پنج عدد داری.</p>
      </PanelCard>

      <div class="period">
        <h2>فروش</h2>
        <PanelSegments v-model="days" :options="PERIODS" label="بازهٔ زمانی" />
      </div>
      <section class="wide" aria-label="نمودار فروش"><SalesChart :series="data.series" /></section>
      <section class="narrow" aria-label="عددهای دوره"><PeriodFigures :data="data" /></section>

      <PanelCard class="wide" title="آخرین سفارش‌ها">
        <template #tools><NuxtLink to="/panel/orders" class="more">همهٔ سفارش‌ها</NuxtLink></template>
        <PanelRows v-if="data.latest_orders.length" :columns="LATEST" :rows="data.latest_orders" :row-key="row => row.code" caption="آخرین سفارش‌ها" :to="orderPage">
          <template #who="{ row }"><NuxtLink :to="orderPage(row)">{{ row.full_name }}</NuxtLink> <span class="quiet">{{ row.city }}</span></template>
          <template #when="{ row }"><time :datetime="row.created_at">{{ formatMoment(row.created_at) }}</time></template>
          <template #status="{ row }"><OrderStatusBadge :status="row.status" :label="row.status_label" /></template>
          <template #total="{ row }">{{ formatNumber(row.total) }}</template>
        </PanelRows>
        <p v-else class="quiet">هنوز سفارشی ثبت نشده است.</p>
      </PanelCard>

      <PanelCard class="narrow top" :title="`پرفروش‌های ${formatNumber(data.days)} روز`">
        <PanelRows v-if="data.top_products.length" :columns="TOP" :rows="data.top_products" :row-key="row => row.id" caption="پرفروش‌ترین کالاها" :to="productPage">
          <template #product="{ row }"><NuxtLink :to="productPage(row)" class="goods" :title="`${row.kind} ${row.name}`"><ProductThumb :image="row.image" /><span class="names">{{ row.name }} <span class="quiet">{{ row.kind }}</span></span></NuxtLink></template>
          <template #quantity="{ row }">{{ formatNumber(row.quantity) }}</template>
          <template #sales="{ row }">{{ formatNumber(row.sales) }}</template>
        </PanelRows>
        <p v-else class="quiet">در این بازه فروشی نبوده است.</p>
      </PanelCard>
    </div>
  </div>
</template>

<style scoped>
.today { margin-bottom: 34px; }
h1 { font-size: 28px; }
.today p { font-size: 17px; color: var(--muted); }
.today a { color: var(--ink); font-weight: 700; text-decoration: underline; text-decoration-color: var(--accent); text-decoration-thickness: 2px; text-underline-offset: 6px; }
.today a:hover, .more:hover { color: var(--brand); }
.desk { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 44px clamp(28px, 4vw, 56px); align-items: start; transition: opacity 0.2s; }
.busy { opacity: 0.55; }
.wide { grid-column: span 8; min-width: 0; }
.narrow { grid-column: span 4; min-width: 0; }
.more { color: var(--brand); font-weight: 600; white-space: nowrap; }
.period { grid-column: 1 / -1; display: flex; align-items: center; gap: 28px; margin-bottom: -28px; }
.quiet { color: var(--muted); }
.goods, .low a { display: flex; align-items: center; gap: 8px; min-width: 0; }
.names { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.waiting .names { max-width: 25em; }
.top .names { max-width: 9.5em; }
.late { color: var(--accent-ink); font-weight: 700; }
.low { border-top: 1px solid var(--ink); }
.low li { border-bottom: 1px solid var(--line); }
.low a { min-height: 46px; gap: 10px; }
.low a:hover { background: var(--surface); }
.low b { margin-inline-start: auto; white-space: nowrap; }
.low .out { color: var(--danger); }
@media (max-width: 1120px) {
  .desk { grid-template-columns: minmax(0, 1fr); gap: 36px; }
  .wide, .narrow { grid-column: 1 / -1; }
  .period { margin-bottom: -20px; }
}
@media (max-width: 760px) {
  .today { margin-bottom: 26px; }
  h1 { font-size: 24px; }
  .waiting .goods { max-width: calc(100vw - 32px); }
  .top .names { max-width: none; }
}
</style>
