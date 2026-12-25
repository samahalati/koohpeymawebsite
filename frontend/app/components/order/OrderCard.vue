<script setup lang="ts">
import type { Order } from '~/types/shop'

defineProps<{ order: Order }>()
</script>

<template>
  <article class="order">
    <header>
      <div><h3>سفارش <bdi>{{ order.code }}</bdi></h3><time :datetime="order.created_at">{{ formatDate(order.created_at) }}</time></div>
      <span class="status" :class="order.status">{{ order.status_label }}</span>
    </header>
    <ul>
      <li v-for="item in order.items" :key="item.slug"><NuxtLink :to="`/product/${item.slug}`">{{ item.name }}</NuxtLink><span>{{ formatNumber(item.quantity) }} عدد</span><b>{{ formatNumber(item.unit_price * item.quantity) }}</b></li>
    </ul>
    <footer><span>ارسال به {{ order.city }}: {{ order.shipping_fee ? `${formatNumber(order.shipping_fee)} تومان` : 'رایگان' }}</span><b>{{ formatNumber(order.total) }} تومان</b></footer>
    <p v-if="order.tracking_code" class="parcel">کد رهگیری پست: <bdi>{{ order.tracking_code }}</bdi></p>
    <UiButton v-if="order.status === 'pending'" :to="`/pay/${order.code}`" tone="brand" arrow>پرداخت</UiButton>
  </article>
</template>

<style scoped>
.order { display: grid; gap: 14px; padding: 24px; border-radius: var(--round-m); background: var(--surface); }
header, footer { display: flex; justify-content: space-between; align-items: center; gap: 14px; }
h3 { font-size: 18px; }
time, footer span { color: var(--muted); font-size: 14px; }
.status { padding: 4px 16px; border-radius: 99px; background: var(--tint); font-weight: 600; font-size: 14px; }
.pending { background: var(--accent); }
.paid, .shipped, .delivered { background: var(--brand); color: #fff; }
li { display: grid; grid-template-columns: 1fr auto 8em; gap: 14px; padding-block: 10px; border-top: 1px solid var(--line); }
li b { text-align: end; }
.parcel { font-size: 15px; }
.parcel bdi { font-weight: 700; }
.order > .button { justify-self: start; }
@media (max-width: 480px) { li { grid-template-columns: 1fr auto; } li span { order: 3; } }
</style>
