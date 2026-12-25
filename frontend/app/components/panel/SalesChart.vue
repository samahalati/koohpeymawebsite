<script setup lang="ts">
import type { Day } from '~/types/panel'

/** Sales per day. Time runs from left to right; one colour, because there is one series. */
const { series } = defineProps<{ series: Day[] }>()
const HEIGHT = 250, TOP = 10, AXIS = 28, SCALE = 74
const host = useTemplateRef<HTMLElement>('host'), width = ref(0), active = ref<number | null>(null)
useResizeObserver(host, (element) => { width.value = element.clientWidth })

const step = computed(() => {
  const rough = Math.max(1, ...series.map(day => day.sales)) / 4, power = 10 ** Math.floor(Math.log10(rough))
  return power * [1, 2, 2.5, 5, 10].find(factor => factor * power >= rough)!
})
const ticks = computed(() => Array.from({ length: 5 }, (_, i) => i * step.value))
const y = (sales: number) => HEIGHT - AXIS - sales / (4 * step.value) * (HEIGHT - AXIS - TOP)
const band = computed(() => (width.value - SCALE) / series.length)
const thickness = computed(() => Math.max(2, Math.min(24, band.value - Math.max(2, band.value * 0.28))))
const middle = (i: number) => SCALE + band.value * (i + 0.5)

/** A column with round shoulders and a flat foot. */
function column(sales: number, i: number) {
  const foot = HEIGHT - AXIS, tall = foot - y(sales), wide = thickness.value, round = Math.min(4, wide / 2, tall)
  if (tall <= 0) return ''
  return `M${middle(i) - wide / 2} ${foot}v${round - tall}q0 ${-round} ${round} ${-round}h${wide - 2 * round}q${round} 0 ${round} ${round}v${tall - round}z`
}
const dates = computed(() => {
  const every = Math.max(1, Math.ceil(series.length / Math.max(2, Math.floor((width.value - SCALE) / 84))))
  return series.flatMap(({ day }, i) => ((series.length - 1 - i) % every ? [] : [{ i, text: formatShortDate(day) }]))
})
const best = computed(() => series.reduce((top, day) => (day.sales > top.sales ? day : top), series[0]!))
const summary = computed(() => `نمودار فروش ${formatNumber(series.length)} روز. بیشترین فروش ${formatShortDate(best.value.day)}، ${formatShort(best.value.sales)} تومان. با کلیدهای چپ و راست روزها را ببین.`)
const tip = computed(() => {
  const day = active.value === null ? undefined : series[active.value]
  return day && { ...day, x: Math.min(width.value - 90, Math.max(SCALE + 30, middle(active.value!))) }
})

function point(event: PointerEvent) {
  const i = Math.floor((event.clientX - host.value!.getBoundingClientRect().left - SCALE) / band.value)
  active.value = i >= 0 && i < series.length ? i : null
}
function walk(event: KeyboardEvent) {
  const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
  if (!by) return
  event.preventDefault()
  active.value = Math.min(series.length - 1, Math.max(0, (active.value ?? series.length) + by))
}
</script>

<template>
  <div>
    <div ref="host" class="chart" dir="ltr" tabindex="0" role="img" :aria-label="summary" @pointermove="point" @pointerdown="point" @pointerleave="active = null" @keydown="walk" @blur="active = null">
      <svg v-if="width" :width="width" :height="HEIGHT" aria-hidden="true">
        <g v-for="tick in ticks" :key="tick">
          <line :x1="SCALE" :x2="width" :y1="y(tick)" :y2="y(tick)" />
          <text :x="SCALE - 10" :y="y(tick) + 4" text-anchor="start">{{ formatShort(tick) }}</text>
        </g>
        <path v-for="(day, i) in series" :key="day.day" :d="column(day.sales, i)" :class="{ active: i === active }" />
        <text v-for="{ i, text } in dates" :key="i" :x="middle(i)" :y="HEIGHT - 6" text-anchor="middle">{{ text }}</text>
      </svg>
      <div v-if="tip" class="tip" dir="rtl" :style="{ left: `${tip.x}px` }">
        <b>{{ formatNumber(tip.sales) }} تومان</b>
        <span>{{ formatNumber(tip.orders) }} سفارش</span>
        <span>{{ formatWeekday(tip.day) }} {{ formatShortDate(tip.day) }}</span>
      </div>
    </div>
    <p class="visually-hidden" aria-live="polite">{{ tip ? `${formatShortDate(tip.day)}: ${formatNumber(tip.sales)} تومان` : '' }}</p>
    <details>
      <summary>جدول روزها</summary>
      <div class="table" tabindex="0" role="region" aria-label="فروش روزانه">
        <table>
          <thead><tr><th scope="col">روز</th><th scope="col">سفارش</th><th scope="col">فروش (تومان)</th></tr></thead>
          <tbody><tr v-for="day in series.toReversed()" :key="day.day"><th scope="row">{{ formatWeekday(day.day) }} {{ formatShortDate(day.day) }}</th><td>{{ formatNumber(day.orders) }}</td><td>{{ formatNumber(day.sales) }}</td></tr></tbody>
        </table>
      </div>
    </details>
  </div>
</template>

<style scoped>
.chart { position: relative; min-height: 250px; border-radius: 8px; }
svg { overflow: visible; }
line { stroke: var(--line); }
text { direction: rtl; font: 12px var(--text); fill: var(--muted); }
path { fill: var(--brand); transition: fill 0.12s; }
path.active { fill: var(--ink); }
.tip { position: absolute; top: 0; translate: -50% 0; display: grid; padding: 8px 14px; border-radius: 12px; background: var(--ink); color: #c9dcde; font-size: 13px; line-height: 1.7; white-space: nowrap; pointer-events: none; }
.tip b { color: #fff; font-size: 15px; }
details { margin-top: 10px; font-size: 14px; }
summary { width: max-content; min-height: 32px; color: var(--brand); cursor: pointer; }
.table { max-height: 260px; overflow-y: auto; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 6px 4px; border-top: 1px solid var(--line); text-align: start; font-weight: 400; }
thead th { position: sticky; top: 0; border: 0; background: #fff; font-weight: 600; }
</style>
