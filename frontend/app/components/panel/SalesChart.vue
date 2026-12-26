<script setup lang="ts">
import type { Day } from '~/types/panel'

/** What has been sold since the first day of the period, next to where the period before stood on the same day. */
const { series } = defineProps<{ series: Day[] }>()
const HEIGHT = 260, TOP = 12, AXIS = 28, SCALE = 78, NAMES = 86
const host = useTemplateRef<HTMLElement>('host'), width = ref(0), active = ref<number | null>(null)
useResizeObserver(host, (element) => { width.value = element.clientWidth })

const totals = computed(() => {
  let now = 0, before = 0
  return series.map(day => ({ ...day, now: now += day.sales, then: before += day.before }))
})
const last = computed(() => totals.value.at(-1)!)
const step = computed(() => {
  const rough = Math.max(1, last.value.now, last.value.then) / 4, power = 10 ** Math.floor(Math.log10(rough))
  return power * [1, 2, 2.5, 5, 10].find(factor => factor * power >= rough)!
})
const ticks = computed(() => Array.from({ length: 5 }, (_, i) => i * step.value))
const y = (sales: number) => HEIGHT - AXIS - sales / (4 * step.value) * (HEIGHT - AXIS - TOP)
const gap = computed(() => (width.value - SCALE - NAMES) / Math.max(1, series.length - 1))
const x = (i: number) => SCALE + gap.value * i
const line = (key: 'now' | 'then') => totals.value.map((day, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(day[key]).toFixed(1)}`).join('')

/** Each line carries its name at its end; where both end close together the names move apart. */
const names = computed(() => {
  const now = y(last.value.now), then = y(last.value.then), push = Math.max(0, 20 - Math.abs(now - then)) / 2, up = now <= then ? -1 : 1
  return { now: now + up * push, then: then - up * push }
})
const dates = computed(() => {
  const every = Math.max(1, Math.ceil(80 / Math.max(1, gap.value)))
  return series.flatMap(({ day }, i) => ((series.length - 1 - i) % every ? [] : [{ i, text: formatShortDate(day) }]))
})
const summary = computed(() => `نمودار جمع فروش ${formatNumber(series.length)} روز: ${formatShort(last.value.now)} تومان، دورهٔ قبل ${formatShort(last.value.then)} تومان. با کلیدهای چپ و راست روزها را ببین.`)
const tip = computed(() => {
  const day = active.value === null ? undefined : totals.value[active.value]
  return day && { ...day, x: Math.min(width.value - 104, Math.max(104, x(active.value!))) }
})

function point(event: PointerEvent) {
  const i = Math.round((event.clientX - host.value!.getBoundingClientRect().left - SCALE) / gap.value)
  active.value = Math.min(series.length - 1, Math.max(0, i))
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
          <line :x1="SCALE" :x2="width - NAMES" :y1="y(tick)" :y2="y(tick)" :class="{ foot: !tick }" />
          <text :x="SCALE - 10" :y="y(tick) + 4" text-anchor="start">{{ formatShort(tick) }}</text>
        </g>
        <text v-for="{ i, text } in dates" :key="i" :x="x(i)" :y="HEIGHT - 6" text-anchor="middle">{{ text }}</text>
        <path :d="line('then')" class="then" />
        <path :d="line('now')" class="now" />
        <text :x="width - NAMES + 8" :y="names.now + 4" text-anchor="end" class="name">این {{ formatNumber(series.length) }} روز</text>
        <text :x="width - NAMES + 8" :y="names.then + 4" text-anchor="end">دورهٔ قبل</text>
        <g v-if="tip">
          <line :x1="x(active!)" :x2="x(active!)" :y1="TOP" :y2="HEIGHT - AXIS" class="cursor" />
          <circle :cx="x(active!)" :cy="y(tip.then)" r="4" class="then" />
          <circle :cx="x(active!)" :cy="y(tip.now)" r="5" class="now" />
        </g>
      </svg>
      <dl v-if="tip" class="tip" dir="rtl" :style="{ left: `${tip.x}px` }">
        <div class="day">{{ formatWeekday(tip.day) }} {{ formatShortDate(tip.day) }}</div>
        <div><dt>فروش همین روز</dt><dd>{{ formatNumber(tip.sales) }}</dd></div>
        <div><dt>جمع تا این روز</dt><dd>{{ formatNumber(tip.now) }}</dd></div>
        <div><dt>دورهٔ قبل تا این روز</dt><dd>{{ formatNumber(tip.then) }}</dd></div>
      </dl>
    </div>
    <p class="visually-hidden" aria-live="polite">{{ tip ? `${formatShortDate(tip.day)}: جمع ${formatNumber(tip.now)} تومان، دورهٔ قبل ${formatNumber(tip.then)}` : '' }}</p>
    <details>
      <summary>فروش روزبه‌روز</summary>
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
.chart { position: relative; min-height: 260px; }
svg { overflow: visible; }
line { stroke: var(--line); }
.foot { stroke: var(--ink); }
.cursor { stroke: var(--muted); }
text { direction: rtl; font: 12px var(--text); fill: var(--muted); }
.name { font-weight: 700; fill: var(--brand); }
path { fill: none; stroke-width: 2.5; stroke-linejoin: round; stroke-linecap: round; }
path.now { stroke: var(--brand); }
path.then { stroke: #7d989e; stroke-width: 1.5; stroke-dasharray: 5 5; }
circle { stroke: #fff; stroke-width: 2; }
circle.now { fill: var(--brand); }
circle.then { fill: #7d989e; }
.tip { position: absolute; top: 0; translate: -50% 0; width: 208px; display: grid; gap: 2px; padding: 10px 12px; border-radius: var(--round-s); background: var(--ink); color: #c9dcde; font-size: 13px; pointer-events: none; }
.tip div { display: flex; justify-content: space-between; gap: 10px; }
.tip .day, .tip dd { color: #fff; font-weight: 600; }
details { margin-top: 8px; }
summary { width: max-content; min-height: 32px; color: var(--brand); cursor: pointer; }
.table { max-height: 260px; overflow-y: auto; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 6px 0; border-top: 1px solid var(--line); text-align: start; font-weight: 400; }
thead th { position: sticky; top: 0; border: 0; background: #fff; color: var(--muted); font-size: 13px; }
</style>
