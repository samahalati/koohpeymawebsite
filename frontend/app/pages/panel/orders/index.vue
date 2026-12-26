<script setup lang="ts">
import type { OrderQuery, OrderRow } from '~/types/panel'
import type { OrderStatus } from '~/types/shop'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp()
const { query, data, isBusy, error, refresh, change } = usePanelList<OrderRow>('orders', ['status'], asked => $panel.orders(asked as OrderQuery))
const STATUSES = [
  { value: 'paid', label: 'آمادهٔ ارسال' }, { value: 'shipped', label: 'در راه' },
  { value: 'delivered', label: 'تحویل‌شده' }, { value: 'pending', label: 'پرداخت‌نشده' }, { value: 'cancelled', label: 'لغوشده' },
] as const
const status = computed(() => query.value.status as OrderStatus | undefined)
</script>

<template>
  <div>
    <PanelHeading title="سفارش‌ها" />
    <UiFilters :count="data ? `${formatNumber(data.count)} سفارش` : ''" :is-filtered="!!query.status" @clear="change({ status: undefined })">
      <PanelSearch :value="query.search as string" label="نام، موبایل یا کد سفارش" @search="change({ search: $event })" />
      <UiPick label="وضعیت" all="همهٔ سفارش‌ها" :options="STATUSES" :chosen="status" @pick="change({ status: $event })" />
    </UiFilters>
    <PanelTiles v-slot="{ row }" :page="data" :row-key="row => row.code" label="سفارش‌ها" :least="230" :is-busy="isBusy" :error="error" @turn="change({ page: $event })" @retry="refresh()">
      <ParcelTile :order="row" :when="formatMoment(row.created_at)" />
    </PanelTiles>
    <template v-if="data && !data.count">
      <UiNotice v-if="query.search || query.status" icon="orders" title="سفارشی با این مشخصات نیست"><UiButton to="/panel/orders">دیدن همهٔ سفارش‌ها</UiButton></UiNotice>
      <UiNotice v-else icon="orders" title="هنوز سفارشی ثبت نشده" text="اولین خرید که انجام شود، اینجا می‌آید." />
    </template>
  </div>
</template>
