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
const status = computed({ get: () => query.value.status as OrderStatus | undefined, set: value => void change({ status: value }) })
</script>

<template>
  <div>
    <PanelHeading title="سفارش‌ها"><PanelSearch :value="query.search as string" label="نام، موبایل یا کد سفارش" @search="change({ search: $event })" /></PanelHeading>
    <PanelSegments v-model="status" class="states" :options="STATUSES" label="وضعیت سفارش" />
    <PanelTiles v-slot="{ row }" :page="data" :row-key="row => row.code" label="سفارش‌ها" :least="230" :is-busy="isBusy" :error="error" @turn="change({ page: $event })" @retry="refresh()">
      <ParcelTile :order="row" :when="formatMoment(row.created_at)" />
    </PanelTiles>
    <template v-if="data && !data.count">
      <UiNotice v-if="query.search || query.status" icon="orders" title="سفارشی با این مشخصات نیست"><UiButton to="/panel/orders">دیدن همهٔ سفارش‌ها</UiButton></UiNotice>
      <UiNotice v-else icon="orders" title="هنوز سفارشی ثبت نشده" text="اولین خرید که انجام شود، اینجا می‌آید." />
    </template>
  </div>
</template>

<style scoped>
.states { margin-bottom: 16px; }
</style>
