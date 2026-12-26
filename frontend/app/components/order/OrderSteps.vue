<script setup lang="ts">
/** How far an order has come: one bar for each step, filled up to where it is. */
defineProps<{ labels: readonly string[], reached: number }>()
</script>

<template>
  <ol><li v-for="(label, i) in labels" :key="label" :class="{ done: i <= reached }" :aria-current="i === reached ? 'step' : undefined">{{ label }}</li></ol>
</template>

<style scoped>
ol { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 4px; }
li { padding-top: 6px; border-top: 4px solid var(--tint-deep); color: var(--muted); font-size: var(--size-s); }
.done { border-color: var(--brand); color: var(--ink); }
[aria-current] { font-weight: 700; }
</style>
