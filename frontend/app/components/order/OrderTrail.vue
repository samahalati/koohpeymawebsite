<script setup lang="ts">
import type { OrderStatus } from '~/types/shop'

/** How far an order has come, as a way up a mountain: paid at its foot, sent half way, delivered on the summit. */
const { status } = defineProps<{ status: OrderStatus }>()
const STOPS = [{ label: 'پرداخت شد', x: 500, y: 142 }, { label: 'فرستاده شد', x: 300, y: 96 }, { label: 'به دستت رسید', x: 100, y: 34 }]
const reached = computed(() => ['paid', 'shipped', 'delivered'].indexOf(status))
/** The trail bends between the stops. */
const LEGS = ['M500 142 L430 132 L382 108 L300 96', 'M300 96 L236 84 L178 52 L100 34']
</script>

<template>
  <div class="trail" role="img" :aria-label="STOPS[reached]?.label ?? 'هنوز پرداخت نشده'">
    <svg viewBox="0 0 600 170" aria-hidden="true">
      <path d="M0 170 V92 L100 34 L160 74 L232 62 L300 96 L396 82 L500 142 L600 150 V170Z" class="rock" />
      <path v-for="(leg, i) in LEGS" :key="leg" :d="leg" class="leg" :class="{ done: i < reached }" />
      <path d="M100 34 V4 h30 l-7 8 7 8 H100" class="flag" :class="{ done: reached === 2 }" />
      <rect v-for="({ x, y }, i) in STOPS" :key="x" :x="x - 9" :y="y - 9" width="18" height="18" :class="{ done: i <= reached }" />
    </svg>
    <ol aria-hidden="true"><li v-for="({ label }, i) in STOPS" :key="label" :class="{ done: i <= reached, now: i === reached }">{{ label }}</li></ol>
  </div>
</template>

<style scoped>
svg { width: 100%; overflow: visible; }
.rock { fill: var(--ink-2); }
.leg { fill: none; stroke: #7fa3a9; stroke-width: 4; stroke-dasharray: 7 8; }
.leg.done { stroke: var(--accent); stroke-width: 6; stroke-dasharray: none; }
.flag { fill: #7fa3a9; stroke: #7fa3a9; stroke-width: 3; }
.flag.done { fill: var(--accent); stroke: var(--accent); }
rect { fill: var(--ink); stroke: #7fa3a9; stroke-width: 4; }
rect.done { fill: var(--accent); stroke: var(--accent); }
ol { display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 10px; text-align: center; font-size: var(--size-m); color: var(--on-ink-2); }
.done { color: #fff; }
.now { font-weight: 700; }
</style>
