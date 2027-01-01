<script setup lang="ts">
/** The time left on a price, as one line of words beside the price. */
const { until } = defineProps<{ until: string }>()

const MINUTE = 60_000
/** Unknown until the page runs in a browser, so the server never prints a time that is already wrong. */
const left = ref<number>()
const words = computed(() => {
  if (left.value === undefined) return '\u00A0'
  const minutes = Math.ceil(left.value / MINUTE)
  if (!minutes) return 'زمان این تخفیف تمام شد'
  const days = Math.floor(minutes / 1440)
  // with days to go the minutes say nothing
  const parts = [[days, 'روز'], [Math.floor(minutes / 60) % 24, 'ساعت'], [days ? 0 : minutes % 60, 'دقیقه']] as const
  return `${parts.filter(([n]) => n).map(([n, name]) => `${formatNumber(n)} ${name}`).join(' و ')} مانده`
})

onMounted(() => {
  const tick = () => { left.value = Math.max(0, Date.parse(until) - Date.now()) }
  tick()
  const timer = setInterval(tick, 1000)
  onBeforeUnmount(() => clearInterval(timer))
})
</script>

<template>
  <p class="time">{{ words }}</p>
</template>

<style scoped>
.time { color: var(--accent-ink); font-weight: 600; font-size: var(--size-s); font-variant-numeric: tabular-nums; }
</style>
