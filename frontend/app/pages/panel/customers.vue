<script setup lang="ts">
import type { Customer } from '~/types/panel'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp()
const { query, data, isBusy, error, refresh, change } = usePanelList<Customer>('customers', [], asked => $panel.customers(asked))
const COLUMNS = [
  { name: 'who', label: 'مشتری' }, { name: 'phone', label: 'موبایل' }, { name: 'city', label: 'شهر' }, { name: 'last', label: 'آخرین سفارش' },
  { name: 'orders', label: 'خرید', figure: true }, { name: 'spent', label: 'جمع خرید (تومان)', figure: true },
]
</script>

<template>
  <div>
    <PanelHeading title="مشتری‌ها" text="هر کس که سفارش داده، با عضویت یا بی‌عضویت." />
    <div class="filters"><PanelSearch :value="query.search as string" label="نام یا موبایل" @search="change({ search: $event })" /></div>
    <PanelTable :columns="COLUMNS" :row-key="row => row.phone" caption="مشتری‌ها" :page="data" :is-busy="isBusy" :error="error" :to="row => `/panel/orders?search=${row.phone}`" @turn="change({ page: $event })" @retry="refresh()">
      <template #who="{ row }"><NuxtLink :to="`/panel/orders?search=${row.phone}`">{{ row.full_name }}</NuxtLink></template>
      <template #phone="{ row }"><bdi>{{ formatDigits(row.phone) }}</bdi></template>
      <template #city="{ row }">{{ row.city }}</template>
      <template #last="{ row }">{{ formatMoment(row.last_order_at) }}</template>
      <template #orders="{ row }">{{ formatNumber(row.orders) }}</template>
      <template #spent="{ row }">{{ formatNumber(row.spent) }}</template>
      <template #empty><UiNotice :title="query.search ? 'کسی با این مشخصات نیست' : 'هنوز کسی خرید نکرده'"><UiButton v-if="query.search" to="/panel/customers">دیدن همه</UiButton></UiNotice></template>
    </PanelTable>
  </div>
</template>

<style scoped>
.filters { margin-bottom: 16px; }
a { font-weight: 600; }
a:hover { color: var(--brand); }
bdi { color: var(--muted); }
</style>
