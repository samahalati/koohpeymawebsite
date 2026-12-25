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
  <ul class="countdown" aria-label="زمان مانده تا پایان پیشنهاد">
    <li v-for="[label, value] in parts" :key="label"><b>{{ value }}</b>{{ label }}</li>
  </ul>
</template>

<style scoped>
.countdown { display: flex; gap: 10px; }
li { width: 58px; height: 58px; border-radius: 50%; display: grid; place-content: center; text-align: center; background: rgb(from var(--ink) r g b / 0.3); color: #fff; font-size: 13px; line-height: 1.35; }
b { font: 700 17px/1.2 var(--display); }
@media (max-width: 480px) { li { width: 52px; height: 52px; } .countdown { gap: 6px; } }
</style>
