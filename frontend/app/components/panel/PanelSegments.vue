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
.segments { display: flex; gap: 22px; max-width: 100%; overflow-x: auto; scrollbar-width: none; }
button { flex: none; min-height: 44px; border-bottom: 2px solid transparent; color: var(--muted); white-space: nowrap; }
button:focus-visible { outline-offset: -3px; }
button:hover { color: var(--ink); }
[aria-pressed='true'] { border-color: var(--ink); color: var(--ink); font-weight: 700; }
</style>
