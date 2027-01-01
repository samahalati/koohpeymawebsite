<script setup lang="ts">
/** A date in the Persian calendar with a time of day. The value is an ISO string. */
const { label, error } = defineProps<{ label: string, error?: string }>()
const model = defineModel<string>({ required: true })
const thisYear = toJalali(Date.now()).year
const date = computed(() => toJalali(model.value))
const years = computed(() => [...new Set([date.value.year, thisYear - 1, thisYear, thisYear + 1])].sort())
const time = computed(() => {
  const minutes = Math.round((Date.parse(model.value) - Date.parse(fromJalali(date.value))) / 6e4)
  return [Math.floor(minutes / 60), minutes % 60].map(part => String(part).padStart(2, '0')).join(':')
})

function change(part: Partial<JalaliDate>, at = time.value) {
  const next = { ...date.value, ...part }
  model.value = fromJalali({ ...next, day: Math.min(next.day, daysIn(next.year, next.month)) }, at || '00:00')
}
const picked = (event: Event) => Number((event.target as HTMLSelectElement).value)
</script>

<template>
  <fieldset>
    <legend>{{ label }}</legend>
    <div>
      <select aria-label="روز" :value="date.day" @change="change({ day: picked($event) })"><option v-for="day in daysIn(date.year, date.month)" :key="day" :value="day">{{ formatCount(day) }}</option></select>
      <select aria-label="ماه" :value="date.month" @change="change({ month: picked($event) })"><option v-for="(month, i) in MONTHS" :key="month" :value="i + 1">{{ month }}</option></select>
      <select aria-label="سال" :value="date.year" @change="change({ year: picked($event) })"><option v-for="year in years" :key="year" :value="year">{{ formatCount(year) }}</option></select>
      <input type="time" aria-label="ساعت" :value="time" @change="change({}, ($event.target as HTMLInputElement).value)">
    </div>
    <p v-if="error" role="alert">{{ error }}</p>
  </fieldset>
</template>

<style scoped>
fieldset { margin: 0; padding: 0; border: 0; min-width: 0; }
legend { padding: 0; margin-bottom: 4px; font-weight: 600; font-size: var(--size-m); }
div { display: flex; flex-wrap: wrap; gap: 8px; }
select, input { min-height: var(--control); border: 1px solid var(--edge-field); border-radius: var(--round-s); }
input { padding: 8px 12px; background: var(--white); }
p { font-size: var(--size-s); color: var(--danger); }
</style>
