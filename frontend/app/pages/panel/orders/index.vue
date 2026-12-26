<script setup lang="ts">
import type { OrderQuery, OrderRow } from '~/types/panel'
import type { OrderStatus } from '~/types/shop'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp()
const { query, data, isBusy, error, refresh, change } = usePanelList<OrderRow>('orders', ['status'], asked => $panel.orders(asked as OrderQuery))
const STATUSES = [
  { value: undefined, label: 'همه' }, { value: 'paid', label: 'آمادهٔ ارسال' }, { value: 'shipped', label: 'در راه' },
  { value: 'delivered', label: 'تحویل‌شده' }, { value: 'pending', label: 'پرداخت‌نشده' }, { value: 'cancelled', label: 'لغوشده' },
] as const
const COLUMNS = [
  { name: 'who', label: 'خریدار' }, { name: 'phone', label: 'موبایل' }, { name: 'city', label: 'شهر' }, { name: 'when', label: 'زمان' },
  { name: 'status', label: 'وضعیت' }, { name: 'code', label: 'کد' }, { name: 'total', label: 'مبلغ (تومان)', figure: true },
]
const status = computed({ get: () => query.value.status as OrderStatus | undefined, set: value => void change({ status: value }) })
</script>

<template>
  <div>
    <PanelHeading title="سفارش‌ها" />
    <div class="filters">
      <PanelSegments v-model="status" :options="STATUSES" label="وضعیت سفارش" />
      <PanelSearch :value="query.search as string" label="نام، موبایل یا کد سفارش" @search="change({ search: $event })" />
    </div>
    <PanelTable :columns="COLUMNS" :row-key="row => row.code" caption="سفارش‌ها" :page="data" :is-busy="isBusy" :error="error" :to="row => `/panel/orders/${row.code}`" @turn="change({ page: $event })" @retry="refresh()">
      <template #who="{ row }"><NuxtLink :to="`/panel/orders/${row.code}`" class="who">{{ row.full_name }}</NuxtLink></template>
      <template #phone="{ row }"><bdi>{{ formatDigits(row.phone) }}</bdi></template>
      <template #code="{ row }"><bdi>{{ row.code }}</bdi></template>
      <template #when="{ row }"><time :datetime="row.created_at">{{ formatMoment(row.created_at) }}</time></template>
      <template #city="{ row }">{{ row.city }}</template>
      <template #status="{ row }"><OrderStatusBadge :status="row.status" :label="row.status_label" /></template>
      <template #total="{ row }">{{ formatNumber(row.total) }}</template>
      <template #empty>
        <UiNotice v-if="query.search || query.status" title="سفارشی با این مشخصات نیست"><UiButton to="/panel/orders">دیدن همهٔ سفارش‌ها</UiButton></UiNotice>
        <UiNotice v-else title="هنوز سفارشی ثبت نشده" text="اولین خرید که انجام شود، اینجا می‌آید." />
      </template>
    </PanelTable>
  </div>
</template>

<style scoped>
.filters { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.who { font-weight: 600; }
.who:hover { color: var(--brand); }
bdi { color: var(--muted); }
</style>
