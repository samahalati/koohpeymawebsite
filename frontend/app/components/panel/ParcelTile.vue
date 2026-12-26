<script setup lang="ts">
import type { OrderRow, WaitingOrder } from '~/types/panel'

/** One order, told by the photos of what is in the parcel. */
const { order, when, isLate } = defineProps<{ order: OrderRow | WaitingOrder, when: string, isLate?: boolean }>()
const SHOWN = 3
const first = computed(() => order.items[0])
const more = computed(() => order.items.length - 1)
</script>

<template>
  <article class="parcel">
    <div class="goods">
      <ProductThumb v-for="(item, i) in order.items.slice(0, SHOWN)" :key="i" :image="item.image" :size="order.items.length > 1 ? 62 : 84" />
      <b v-if="order.items.length > SHOWN">+{{ formatNumber(order.items.length - SHOWN) }}</b>
    </div>
    <h3><NuxtLink :to="`/panel/orders/${order.code}`">{{ order.full_name }}</NuxtLink></h3>
    <p v-if="first" class="what">{{ first.name }}<template v-if="describeChoice(first)">، {{ describeChoice(first) }}</template><template v-if="more"> و {{ formatNumber(more) }} کالای دیگر</template></p>
    <p v-if="'status' in order" class="state"><OrderStatusBadge :status="order.status" :label="order.status_label" />{{ when }}</p>
    <footer><span>{{ order.city }}</span><span v-if="!('status' in order)" :class="{ late: isLate }">{{ when }}</span><b>{{ formatNumber(order.total) }}</b></footer>
  </article>
</template>

<style scoped>
.parcel { position: relative; display: flex; flex-direction: column; min-width: 0; padding: 14px 16px; border-radius: 14px; background: var(--parcel, var(--surface)); }
.parcel:hover { outline: 2px solid var(--ink); }
.goods { display: flex; align-items: center; gap: 6px; height: 84px; margin-bottom: 10px; }
.state { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 8px; margin-top: 8px; font-size: 14px; color: var(--muted); }
h3 { font: 700 16px/1.6 var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
h3 a::after { content: ''; position: absolute; inset: 0; border-radius: inherit; }
.what { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; }
footer { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 12px; margin-top: auto; padding-top: 8px; font-size: 14px; color: var(--muted); }
footer b { margin-inline-start: auto; color: var(--ink); }
.late { font-weight: 700; color: var(--accent-ink); }
/* on a phone the photo stands beside the words, so more orders fit on a screen */
@media (max-width: 480px) {
  .parcel { display: grid; grid-template-columns: 84px minmax(0, 1fr); column-gap: 14px; }
  .goods { grid-row: span 4; align-self: center; margin: 0; }
  .goods > :nth-child(n + 2) { display: none; }
}
</style>
