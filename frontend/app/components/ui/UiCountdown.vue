<script setup lang="ts">
const { until } = defineProps<{ until: string }>()

const SECOND = 1000, MINUTE = 60 * SECOND, HOUR = 60 * MINUTE, DAY = 24 * HOUR
/** Unknown until the page runs in a browser, so the server never prints a time that is already wrong. */
const left = ref<number>()
const parts = computed(() => {
  const ms = left.value
  const show = (size: number, wrap = Infinity) => (ms === undefined ? '--' : formatCount(Math.floor(ms / size) % wrap, 2))
  return [['روز', show(DAY)], ['ساعت', show(HOUR, 24)], ['دقیقه', show(MINUTE, 60)], ['ثانیه', show(SECOND, 60)]] as const
})

onMounted(() => {
  const tick = () => { left.value = Math.max(0, Date.parse(until) - Date.now()) }
  tick()
  const timer = setInterval(tick, SECOND)
  onBeforeUnmount(() => clearInterval(timer))
})
</script>

<template>
  <!-- a clock reads from left to right in Persian too: the seconds are its last pair on the right -->
  <ul class="countdown" dir="ltr" aria-label="زمان مانده تا پایان پیشنهاد">
    <li v-for="[label, value] in parts" :key="label"><b>{{ value }}</b>{{ label }}</li>
  </ul>
</template>

<style scoped>
.countdown { display: inline-flex; padding: 4px 2px; border-radius: var(--round-s); background: var(--surface); }
li { position: relative; min-width: 35px; padding-inline: 1px; text-align: center; font-size: var(--size-s); line-height: 1.35; color: var(--muted); }
b { display: block; font-variant-numeric: tabular-nums; font-size: var(--size-l); font-weight: 700; color: var(--ink); }
li + li::before { content: ':'; position: absolute; left: -2px; top: 0; font-size: var(--size-l); font-weight: 700; }
</style>
