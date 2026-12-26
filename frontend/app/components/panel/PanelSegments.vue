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
.segments { display: flex; flex-wrap: wrap; gap: 4px; }
button { min-height: 44px; padding-inline: 14px; border-radius: var(--round-control); white-space: nowrap; }
@media (hover: hover) { button:hover { background: rgb(from currentColor r g b / 0.12); } }
[aria-pressed='true'], [aria-pressed='true']:hover { background: var(--tint); font-weight: 700; }
.on-dark [aria-pressed='true'] { background: #fff; color: var(--ink); }
</style>
