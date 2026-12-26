<script setup lang="ts">
/** Real reviews only. A product nobody has reviewed says so instead of showing stars. */
defineProps<{ rating: number | null }>()
</script>

<template>
  <span class="rating" :class="{ empty: !rating }">
    <template v-if="rating"><UiIcon name="star" :size="15" filled /><span class="visually-hidden">امتیاز</span><b>{{ formatNumber(rating) }}</b></template>
    <template v-else>بدون نظر</template>
  </span>
</template>

<style scoped>
.rating { display: inline-flex; align-items: center; gap: 4px; font-size: var(--size-s); white-space: nowrap; }
svg { color: var(--accent-deep); }
.empty { color: var(--muted); font-size: var(--size-s); }
</style>
