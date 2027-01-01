<script setup lang="ts">
import type { Order } from '~/types/shop'

defineProps<{ order: Order }>()
</script>

<template>
  <article class="order">
    <header>
      <div><h3><bdi>{{ formatDigits(order.code) }}</bdi></h3><time :datetime="order.created_at">{{ formatDate(order.created_at) }}</time></div>
      <OrderStatusBadge :status="order.status" :label="order.status_label" />
    </header>
    <ul>
      <li v-for="item in order.items" :key="[item.slug, item.color, item.size].join()">
        <ProductThumb :image="item.image" :size="64" />
        <NuxtLink :to="`/product/${item.slug}`">{{ item.name }}<small>{{ [describeChoice(item), `${formatNumber(item.quantity)} عدد`].filter(Boolean).join('، ') }}</small></NuxtLink>
        <b>{{ formatNumber(item.unit_price * item.quantity) }}</b>
      </li>
    </ul>
    <p v-if="order.tracking_code" class="parcel">کد رهگیری پست: <bdi>{{ formatDigits(order.tracking_code) }}</bdi></p>
    <footer><span>{{ order.shipping_fee ? `با ${formatNumber(order.shipping_fee)} تومان ارسال به ${order.city}` : `ارسال رایگان به ${order.city}` }}</span><b>{{ formatNumber(order.total) }}<small> تومان</small></b></footer>
    <UiButton v-if="order.status === 'pending'" :to="`/pay/${order.code}`">پرداخت</UiButton>
  </article>
</template>

<style scoped>
.order { display: flex; flex-direction: column; gap: calc(12 * var(--f)); padding: calc(20 * var(--f)); border-radius: var(--round-l); background: var(--surface); }
header, footer { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
h3 { font: 700 var(--size-l)/1.6 var(--text); }
time, footer span, small { color: var(--muted); font-size: var(--size-s); }
ul { flex: 1; display: grid; align-content: start; gap: 8px; }
li { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 12px; }
li a { line-height: 1.6; font-weight: 600; }
@media (hover: hover) { li a:hover { color: var(--brand); } }
li small { display: block; font-weight: 400; }
li b { font-size: var(--size-s); }
.parcel { padding: 8px 12px; border-radius: var(--round-s); background: var(--white); font-size: var(--size-m); }
.parcel bdi { font-weight: 700; }
footer { align-items: baseline; }
footer b { font-size: var(--size-l); white-space: nowrap; }
</style>
