<script setup lang="ts">
import type { Compared, Dashboard, Period } from '~/types/panel'

/** What the shop sold in the period: the sum, its days, and the three numbers it is made of. */
const { data } = defineProps<{ data: Dashboard }>()
const days = defineModel<Period>({ required: true })
const PERIODS = [{ value: 7, label: '۷ روز' }, { value: 30, label: '۳۰ روز' }, { value: 90, label: '۹۰ روز' }] as const
const figures = computed(() => [
  { icon: 'receipt', label: 'سفارش', ...data.orders }, { icon: 'basket', label: 'تومان، میانگین سفارش', ...data.basket }, { icon: 'newcomer', label: 'مشتری تازه', ...data.customers },
] as const)
function change({ value, previous }: Compared) {
  if (!previous) return value ? 'دورهٔ قبل صفر بود' : 'مثل دورهٔ قبل'
  const percent = Math.round((value / previous - 1) * 100)
  return percent ? `${formatNumber(Math.abs(percent))}٪ ${percent < 0 ? 'کمتر' : 'بیشتر'} از دورهٔ قبل` : 'مثل دورهٔ قبل'
}
</script>

<template>
  <PanelCard tone="ink">
    <div class="top">
      <div><h2><PanelIcon name="sales" :size="30" />فروش {{ formatNumber(data.days) }} روز گذشته</h2><p class="sum">{{ formatNumber(data.sales.value) }}<span> تومان</span></p><p>{{ change(data.sales) }}</p></div>
      <PanelSegments v-model="days" :options="PERIODS" label="بازهٔ زمانی" />
    </div>
    <SalesChart :series="data.series" />
    <dl><div v-for="figure in figures" :key="figure.label"><PanelIcon :name="figure.icon" :size="34" /><dd>{{ formatNumber(figure.value) }}</dd><dt>{{ figure.label }}<small>{{ change(figure) }}</small></dt></div></dl>
  </PanelCard>
</template>

<style scoped>
.top { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 10px; }
h2 { display: flex; align-items: center; gap: 10px; }
.sum { font: 700 clamp(30px, 3.6vw, 48px)/1.4 var(--display); }
.sum span { font-size: var(--size-l); font-weight: 400; }
p, dt { color: var(--on-ink-2); font-size: var(--size-s); }
.sum { color: #fff; }
dl { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-top: 18px; }
dl div { display: grid; grid-template-columns: 34px minmax(0, 1fr); align-content: start; column-gap: 12px; padding-top: 14px; border-top: 1px solid rgb(255 255 255 / 0.16); }
dl .sign { grid-row: span 2; margin-top: 2px; }
dd { font: 700 var(--size-xl)/1.5 var(--display); }
small { display: block; font-size: var(--size-s); }
@media (max-width: 560px) { dl { grid-template-columns: 1fr 1fr; } dl div:nth-child(2) { grid-column: 1 / -1; order: 3; } }
</style>
