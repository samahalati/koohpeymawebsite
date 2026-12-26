<script setup lang="ts">
import type { OrderRow, WaitingOrder } from '~/types/panel'

/** One order, told by the photos of what is in the parcel. */
const { order, when, isLate } = defineProps<{ order: OrderRow | WaitingOrder, when: string, isLate?: boolean }>()
const first = computed(() => order.items[0])
const more = computed(() => order.items.length - 1)
</script>

<template>
  <article class="parcel">
    <span class="goods"><ProductThumb :image="first?.image ?? null" :size="68" /><b v-if="more">+{{ formatNumber(more) }}</b></span>
    <div>
      <h3><NuxtLink :to="`/panel/orders/${order.code}`">{{ order.full_name }}</NuxtLink></h3>
      <p v-if="first" class="what">{{ first.name }}<template v-if="describeChoice(first)">، {{ describeChoice(first) }}</template><template v-if="more"> و {{ formatNumber(more) }} کالای دیگر</template></p>
      <p v-if="'status' in order" class="state"><OrderStatusBadge :status="order.status" :label="order.status_label" />{{ when }}</p>
      <footer><span>{{ order.city }}</span><span v-if="!('status' in order)" :class="{ late: isLate }">{{ when }}</span><b>{{ formatNumber(order.total) }}</b></footer>
    </div>
  </article>
</template>

<style scoped>
.parcel { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: 4px calc(14 * var(--f)); min-width: 0; padding: calc(12 * var(--f)) calc(16 * var(--f)) calc(12 * var(--f)) calc(14 * var(--f)); border-radius: var(--round-s); background: var(--parcel, var(--surface)); }
@media (hover: hover) { .parcel:hover h3 { color: var(--brand); } }
/* beside the picture, or under it where the tile is narrow */
div { flex: 1 1 120px; min-width: 0; }
.goods { position: relative; flex: none; }
.goods b { position: absolute; bottom: -4px; left: -4px; padding-inline: 5px; border-radius: var(--round-s); background: var(--ink); color: #fff; font-size: var(--size-s); line-height: 20px; }
.state { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 8px; margin-block: 2px; font-size: var(--size-s); color: var(--muted); }
/* a name takes a second line before it is cut */
h3, .what { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
h3 { font: 700 var(--size-m)/1.6 var(--text); }
h3 a::after { content: ''; position: absolute; inset: 0; border-radius: inherit; }
.what { font-size: var(--size-s); }
footer { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 12px; font-size: var(--size-s); color: var(--muted); }
footer b { margin-inline-start: auto; color: var(--ink); }
.late { font-weight: 700; color: var(--accent-ink); }
</style>
