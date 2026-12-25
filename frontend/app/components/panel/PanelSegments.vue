<script setup lang="ts" generic="T extends string | number | undefined">
/** One choice out of a few, shown side by side. */
defineProps<{ options: readonly { value: T, label: string }[], label: string }>()
const model = defineModel<T>()
</script>

<template>
  <div class="segments" role="group" :aria-label="label">
    <button v-for="option in options" :key="String(option.value)" type="button" :aria-pressed="model === option.value" @click="model = option.value">{{ option.label }}</button>
  </div>
</template>

<style scoped>
.segments { display: flex; max-width: 100%; padding: 4px; border-radius: 99px; background: var(--tint); overflow-x: auto; scrollbar-width: none; }
button { flex: none; min-height: 40px; padding: 4px 18px; border-radius: 99px; font-size: 14px; white-space: nowrap; }
button:hover { color: var(--brand-deep); }
[aria-pressed='true'] { background: #fff; font-weight: 700; }
</style>
