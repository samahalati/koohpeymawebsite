<script setup lang="ts">
import { Star } from '@lucide/vue'

/** Real reviews only. A product nobody has reviewed says so instead of showing stars. */
defineProps<{ rating: number | null }>()
</script>

<template>
  <span class="rating" :class="{ empty: !rating }">
    <template v-if="rating"><Star :size="15" fill="currentColor" aria-hidden="true" /><span class="visually-hidden">امتیاز</span><b>{{ formatNumber(rating) }}</b></template>
    <template v-else>بدون نظر</template>
  </span>
</template>

<style scoped>
.rating { display: inline-flex; align-items: center; gap: 4px; font-size: 14px; white-space: nowrap; }
svg { color: var(--accent-deep); }
.empty { color: var(--muted); font-size: 13px; }
</style>
