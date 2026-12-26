<script setup lang="ts">
import type { Compared, Dashboard } from '~/types/panel'

/** The numbers of the period in one table, each beside the same number of the period before. */
const { data } = defineProps<{ data: Dashboard }>()
const rows = computed(() => [
  { label: 'فروش', ...data.sales }, { label: 'سفارش', ...data.orders },
  { label: 'میانگین هر سفارش', ...data.basket }, { label: 'مشتری تازه', ...data.customers },
])
function change({ value, previous }: Compared) {
  if (!previous) return value ? 'قبلاً صفر بود' : 'بدون تغییر'
  const percent = Math.round((value / previous - 1) * 100)
  return percent ? `${formatNumber(Math.abs(percent))}٪ ${percent < 0 ? 'کمتر' : 'بیشتر'}` : 'بدون تغییر'
}
</script>

<template>
  <table>
    <caption class="visually-hidden">عددهای {{ formatNumber(data.days) }} روز گذشته کنار دورهٔ قبل</caption>
    <thead><tr><td class="unit">مبلغ‌ها به تومان</td><th scope="col">این {{ formatNumber(data.days) }} روز</th><th scope="col">دورهٔ قبل</th></tr></thead>
    <tbody>
      <tr v-for="row in rows" :key="row.label">
        <th scope="row">{{ row.label }}<small :class="{ down: row.value < row.previous }">{{ change(row) }}</small></th>
        <td class="now">{{ formatNumber(row.value) }}</td>
        <td>{{ formatNumber(row.previous) }}</td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
table { width: 100%; border-collapse: collapse; }
thead th { padding-bottom: 6px; font-size: 13px; font-weight: 400; color: var(--muted); text-align: start; white-space: nowrap; }
thead { border-bottom: 1px solid var(--ink); }
tbody tr { border-bottom: 1px solid var(--line); }
tbody th { padding-block: 9px; font-weight: 400; text-align: start; line-height: 1.6; }
td { width: 1%; padding-inline-start: 18px; color: var(--muted); white-space: nowrap; }
thead th { padding-inline-start: 18px; }
.unit { padding: 0 0 6px; font-size: 13px; }
.now { font-size: 17px; font-weight: 700; color: var(--ink); }
small { display: block; font-size: 13px; color: var(--brand); }
.down { color: var(--danger); }
</style>
