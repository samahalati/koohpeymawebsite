<script setup lang="ts">
import type { Customer } from '~/types/panel'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp()
const { query, data, isBusy, error, refresh, change } = usePanelList<Customer>('customers', [], asked => $panel.customers(asked))
const COLUMNS = [
  { name: 'who', label: 'مشتری' }, { name: 'city', label: 'شهر' }, { name: 'last', label: 'آخرین سفارش' },
  { name: 'orders', label: 'خرید', end: true }, { name: 'spent', label: 'جمع خرید (تومان)', end: true },
]
</script>

<template>
  <div>
    <PanelHeading title="مشتری‌ها" text="هر کس که سفارش داده، با عضویت یا بی‌عضویت." />
    <div class="filters"><PanelSearch :value="query.search as string" label="نام یا موبایل" @search="change({ search: $event })" /></div>
    <PanelTable :columns="COLUMNS" :row-key="row => row.phone" caption="مشتری‌ها" :page="data" :is-busy="isBusy" :error="error" :to="row => `/panel/orders?search=${row.phone}`" @turn="change({ page: $event })" @retry="refresh()">
      <template #who="{ row }"><NuxtLink :to="`/panel/orders?search=${row.phone}`"><b>{{ row.full_name }}</b><bdi>{{ formatDigits(row.phone) }}</bdi></NuxtLink></template>
      <template #city="{ row }">{{ row.city }}</template>
      <template #last="{ row }">{{ formatMoment(row.last_order_at) }}</template>
      <template #orders="{ row }">{{ formatNumber(row.orders) }}</template>
      <template #spent="{ row }"><b>{{ formatNumber(row.spent) }}</b></template>
      <template #empty><UiNotice :title="query.search ? 'کسی با این مشخصات نیست' : 'هنوز کسی خرید نکرده'"><UiButton v-if="query.search" to="/panel/customers">دیدن همه</UiButton></UiNotice></template>
    </PanelTable>
  </div>
</template>

<style scoped>
.filters { margin-bottom: 16px; }
a { display: grid; line-height: 1.6; }
a:hover b { color: var(--brand); }
bdi { justify-self: start; font-size: 14px; color: var(--muted); }
</style>
