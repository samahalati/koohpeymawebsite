<script setup lang="ts">
import { MessageSquare, PackageOpen, Truck } from '@lucide/vue'
import type { Period } from '~/types/panel'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp()
const PERIODS = [{ value: 7, label: '۷ روز' }, { value: 30, label: '۳۰ روز' }, { value: 90, label: '۹۰ روز' }] as const
const days = ref<Period>(30)
const { data, error, status, refresh } = useAsyncData('panel-dashboard', () => $panel.dashboard(days.value), { watch: [days] })

const todo = computed(() => data.value && [
  { count: data.value.todo.to_ship, label: 'سفارش آمادهٔ ارسال', to: '/panel/orders?status=paid', icon: Truck },
  { count: data.value.todo.messages, label: 'پیام بی‌جواب', to: '/panel/messages', icon: MessageSquare },
  { count: data.value.todo.low_stock, label: 'کالای رو به اتمام', to: '/panel/products?state=low', icon: PackageOpen },
])
const most = computed(() => Math.max(1, ...data.value?.top_products.map(({ sales }) => sales) ?? []))
</script>

<template>
  <div>
    <PanelHeading title="داشبورد"><PanelSegments v-model="days" :options="PERIODS" label="بازهٔ زمانی" /></PanelHeading>
    <UiNotice v-if="error" title="داشبورد باز نشد" :text="error.message"><UiButton @click="refresh()">دوباره</UiButton></UiNotice>
    <p v-else-if="!data" role="status">در حال آوردن…</p>
    <div v-else class="grid" :class="{ busy: status === 'pending' }">
      <ul class="todo">
        <li v-for="item in todo" :key="item.label"><NuxtLink :to="item.to" :class="{ none: !item.count }"><component :is="item.icon" :size="22" :stroke-width="1.6" aria-hidden="true" /><b>{{ formatNumber(item.count) }}</b>{{ item.label }}</NuxtLink></li>
      </ul>

      <PanelCard class="sales">
        <StatTile label="فروش" :figure="data.sales" :days="data.days" unit="تومان" large />
        <SalesChart :series="data.series" />
      </PanelCard>
      <div class="tiles">
        <StatTile label="سفارش پرداخت‌شده" :figure="data.orders" :days="data.days" />
        <StatTile label="میانگین هر سفارش" :figure="data.basket" :days="data.days" unit="تومان" />
        <StatTile label="مشتری تازه" :figure="data.customers" :days="data.days" />
      </div>

      <PanelCard class="latest" title="آخرین سفارش‌ها">
        <template #tools><NuxtLink to="/panel/orders" class="more">همهٔ سفارش‌ها</NuxtLink></template>
        <ul class="rows">
          <li v-for="order in data.latest_orders" :key="order.code">
            <NuxtLink :to="`/panel/orders/${order.code}`">
              <span><b>{{ order.full_name }}</b><small>{{ formatMoment(order.created_at) }}</small></span>
              <OrderStatusBadge :status="order.status" :label="order.status_label" />
              <span class="sum">{{ formatNumber(order.total) }}<small>تومان</small></span>
            </NuxtLink>
          </li>
        </ul>
        <p v-if="!data.latest_orders.length" class="none">هنوز سفارشی ثبت نشده است.</p>
      </PanelCard>

      <PanelCard class="top" title="پرفروش‌ها" :hint="`مبلغ فروش در ${formatNumber(data.days)} روز`">
        <ol>
          <li v-for="product in data.top_products" :key="product.id" :title="`${formatNumber(product.quantity)} عدد`">
            <NuxtLink :to="`/panel/products/${product.id}`">{{ product.kind }} {{ product.name }}</NuxtLink>
            <span>{{ formatShort(product.sales) }}</span>
            <i :style="{ width: `${product.sales / most * 100}%` }" />
          </li>
        </ol>
        <p v-if="!data.top_products.length" class="none">در این بازه فروشی نبوده است.</p>
      </PanelCard>

      <PanelCard v-if="data.low_stock.length" class="low" title="رو به اتمام" hint="پنج عدد یا کمتر مانده">
        <ul>
          <li v-for="product in data.low_stock" :key="product.id">
            <NuxtLink :to="`/panel/products/${product.id}`">
              <img v-if="product.image" :src="assetUrl(product.image)" alt="" loading="lazy">
              <span><b>{{ product.name }}</b><small>{{ product.kind }}</small></span>
              <strong :class="{ out: !product.stock }">{{ product.stock ? `${formatNumber(product.stock)} عدد` : 'تمام شد' }}</strong>
            </NuxtLink>
          </li>
        </ul>
      </PanelCard>
    </div>
  </div>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; align-items: start; transition: opacity 0.2s; }
.busy { opacity: 0.55; }
.todo { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
.todo a { display: flex; align-items: center; gap: 12px; min-height: 60px; padding: 8px 20px; border-radius: 99px; background: var(--tint); transition: background 0.2s; }
.todo a:hover { background: var(--accent-tint); }
.todo b { font-size: 21px; }
.todo svg { color: var(--brand); }
.todo .none { background: #fff; color: var(--muted); }
.todo .none b { font-weight: 400; }
.sales { grid-column: span 2; display: grid; gap: 22px; }
.tiles { display: grid; gap: 18px; align-self: stretch; }
.latest { grid-column: span 2; }
.more { font-size: 14px; color: var(--brand); font-weight: 600; min-height: 32px; }
.rows a { display: grid; grid-template-columns: minmax(0, 1fr) auto 9.5em; align-items: center; gap: 16px; padding: 10px 8px; margin-inline: -8px; border-radius: 12px; }
.rows a:hover, .low a:hover { background: var(--surface); }
.rows li + li { border-top: 1px solid var(--surface); }
small { display: block; font-size: 13px; color: var(--muted); font-weight: 400; }
.sum { text-align: end; font-weight: 700; }
.sum small { display: inline; margin-inline-start: 5px; }
.none { color: var(--muted); }
ol { display: grid; gap: 16px; }
ol li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 12px; font-size: 15px; }
ol a { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
ol a:hover { color: var(--brand); }
ol i { grid-column: 1 / -1; height: 8px; border-radius: 4px 0 0 4px; background: var(--brand); }
.low { grid-column: 1 / -1; }
.low ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 8px; }
.low a { display: flex; align-items: center; gap: 12px; padding: 8px; border-radius: 14px; }
.low img { width: 52px; height: 52px; object-fit: contain; }
.low strong { margin-inline-start: auto; font-size: 14px; color: var(--accent-ink); }
.low .out { color: var(--danger); }
@media (max-width: 1100px) { .sales, .latest, .top { grid-column: 1 / -1; } .tiles { grid-column: 1 / -1; grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 700px) {
  .grid, .todo { gap: 12px; }
  .todo, .tiles { grid-template-columns: minmax(0, 1fr); }
  .rows a { grid-template-columns: minmax(0, 1fr) auto; }
  .rows .sum { grid-column: 1 / -1; text-align: start; }
}
</style>
