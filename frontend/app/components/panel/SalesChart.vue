<script setup lang="ts">
import type { Day } from '~/types/panel'

/** The sales of each day as the outline of a ridge, with the ridge of the period before behind it. */
const { series } = defineProps<{ series: Day[] }>()
const TOP = 14, AXIS = 26, SCALE = 74, EDGE = 14, TICKS = 3
/** More days than this are added up by the week, or the ridge would be all needles. */
const MOST_DAYS = 45
const host = useTemplateRef<HTMLElement>('host'), width = ref(0), active = ref<number | null>(null)
/** The ridge keeps its shape: it is as tall as its width asks for, never so flat that the days cannot be told apart. */
const height = computed(() => Math.round(Math.min(270, Math.max(170, width.value * 0.42))))
useResizeObserver(host, (element) => { width.value = element.clientWidth })
watch(() => series, () => { active.value = null })

const isWeekly = computed(() => series.length > MOST_DAYS)
const points = computed(() => {
  if (!isWeekly.value) return series
  // counted back from today, so that the last week is a whole one; the first may be shorter
  return Array.from({ length: Math.ceil(series.length / 7) }, (_, i) => series.slice(Math.max(0, series.length - 7 * (i + 1)), series.length - 7 * i)).reverse()
    .map(week => ({
      day: week[0]!.day, sales: week.reduce((sum, day) => sum + day.sales, 0),
      orders: week.reduce((sum, day) => sum + day.orders, 0), before: week.reduce((sum, day) => sum + day.before, 0),
    }))
})
const step = computed(() => {
  const rough = Math.max(1, ...points.value.flatMap(({ sales, before }) => [sales, before])) / TICKS, power = 10 ** Math.floor(Math.log10(rough))
  return power * [1, 2, 2.5, 5, 10].find(factor => factor * power >= rough)!
})
const ticks = computed(() => Array.from({ length: TICKS + 1 }, (_, i) => i * step.value))
const y = (sales: number) => height.value - AXIS - sales / (TICKS * step.value) * (height.value - AXIS - TOP)
const gap = computed(() => (width.value - SCALE - EDGE) / Math.max(1, points.value.length - 1))
const x = (i: number) => SCALE + gap.value * i
const line = (key: 'sales' | 'before') => points.value.map((day, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(day[key]).toFixed(1)}`).join('')
const ridge = (key: 'sales' | 'before') => `${line(key)}L${x(points.value.length - 1).toFixed(1)} ${y(0)}L${SCALE} ${y(0)}Z`

const dates = computed(() => {
  const every = Math.max(1, Math.ceil(80 / Math.max(1, gap.value))), last = points.value.length - 1
  return points.value.flatMap(({ day }, i) => ((last - i) % every ? [] : [{ i, text: formatShortDate(day) }]))
})
const summary = computed(() => `نمودار فروش ${isWeekly.value ? 'هفته‌به‌هفته' : 'روزبه‌روز'}، ${formatNumber(series.length)} روز گذشته. با کلیدهای چپ و راست عددها را ببین.`)
const nameOf = (day: string) => (isWeekly.value ? `هفتهٔ ${formatShortDate(day)}` : `${formatWeekday(day)} ${formatShortDate(day)}`)
const tip = computed(() => {
  const day = active.value === null ? undefined : points.value[active.value]
  return day && { ...day, x: Math.min(width.value - 104, Math.max(104, x(active.value!))) }
})

function point(event: PointerEvent) {
  const i = Math.round((event.clientX - host.value!.getBoundingClientRect().left - SCALE) / gap.value)
  active.value = Math.min(points.value.length - 1, Math.max(0, i))
}
function walk(event: KeyboardEvent) {
  const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
  if (!by) return
  event.preventDefault()
  active.value = Math.min(points.value.length - 1, Math.max(0, (active.value ?? points.value.length) + by))
}
</script>

<template>
  <div>
    <ul class="legend"><li class="now">این دوره</li><li>دورهٔ قبل</li></ul>
    <div ref="host" class="chart" dir="ltr" tabindex="0" role="img" :aria-label="summary" @pointermove="point" @pointerdown="point" @pointerleave="active = null" @keydown="walk" @blur="active = null">
      <svg v-if="width" :width="width" :height="height" aria-hidden="true">
        <g v-for="tick in ticks" :key="tick">
          <line :x1="SCALE" :x2="width - EDGE" :y1="y(tick)" :y2="y(tick)" />
          <text :x="SCALE - 10" :y="y(tick) + 4" text-anchor="start">{{ formatShort(tick) }}</text>
        </g>
        <text v-for="{ i, text } in dates" :key="i" :x="x(i)" :y="height - 5" :text-anchor="i === points.length - 1 ? 'start' : 'middle'">{{ text }}</text>
        <path :d="ridge('before')" class="before" />
        <path :d="ridge('sales')" class="now" />
        <path :d="line('before')" class="edge" />
        <g v-if="tip">
          <line :x1="x(active!)" :x2="x(active!)" :y1="TOP" :y2="height - AXIS" class="cursor" />
          <circle :cx="x(active!)" :cy="y(tip.before)" r="4" class="before" />
          <circle :cx="x(active!)" :cy="y(tip.sales)" r="6" class="now" />
        </g>
      </svg>
      <dl v-if="tip" class="tip" dir="rtl" :style="{ left: `${tip.x}px` }">
        <div class="day">{{ nameOf(tip.day) }}</div>
        <div><dt>فروش</dt><dd>{{ formatNumber(tip.sales) }}</dd></div>
        <div><dt>سفارش</dt><dd>{{ formatNumber(tip.orders) }}</dd></div>
        <div><dt>دورهٔ قبل</dt><dd>{{ formatNumber(tip.before) }}</dd></div>
      </dl>
    </div>
    <p class="visually-hidden" aria-live="polite">{{ tip ? `${nameOf(tip.day)}: ${formatNumber(tip.sales)} تومان، دورهٔ قبل ${formatNumber(tip.before)}` : '' }}</p>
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
.legend { display: flex; gap: 20px; margin-block: 8px 4px; font-size: var(--size-s); color: var(--muted); }
.legend li::before { content: ''; display: inline-block; width: 12px; height: 12px; margin-inline-end: 8px; vertical-align: -1px; background: var(--tint); border: 1.5px solid var(--edge-field); }
.legend .now::before { background: var(--brand); border-color: var(--brand); }
.chart { position: relative; min-height: 170px; }
line { stroke: var(--line); }
.cursor { stroke: var(--ink); }
text { direction: rtl; font: 12px var(--text); fill: var(--muted); }
path.before { fill: var(--tint); }
path.now { fill: var(--brand); }
.edge { fill: none; stroke: var(--edge-field); stroke-width: 1.5; }
circle { stroke: var(--white); stroke-width: 2; }
circle.now { fill: var(--ink); }
circle.before { fill: var(--edge-field); }
.tip { position: absolute; top: 0; translate: -50% 0; width: 200px; display: grid; gap: 2px; padding: 8px 12px; border-radius: var(--round-l); background: var(--white); border: 1px solid var(--line); box-shadow: var(--lift); color: var(--muted); font-size: var(--size-s); pointer-events: none; }
.tip div { display: flex; justify-content: space-between; gap: 8px; }
.tip .day, .tip dd { color: var(--ink); font-weight: 700; }
details { margin-top: 4px; }
summary { width: max-content; min-height: 38px; margin-inline: -12px; padding: 8px 12px; border-radius: var(--round-control); font-size: var(--size-s); font-weight: 700; cursor: pointer; }
@media (hover: hover) { summary:hover { background: var(--surface); } }
.table { max-height: 240px; overflow-y: auto; border-radius: var(--round-l); background: var(--white); color: var(--ink); }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 4px 0; text-align: start; font-weight: 400; }
thead th { position: sticky; top: 0; background: var(--white); color: var(--muted); font-size: var(--size-s); }
</style>
