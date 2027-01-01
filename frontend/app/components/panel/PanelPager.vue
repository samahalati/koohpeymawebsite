<script setup lang="ts">
defineProps<{ page: number, pages: number }>()
defineEmits<{ turn: [page: number] }>()
</script>

<template>
  <nav v-if="pages > 1" aria-label="صفحه‌های فهرست">
    <button type="button" :disabled="page === 1" @click="$emit('turn', page - 1)">قبلی</button>
    <span>صفحهٔ {{ formatNumber(page) }} از {{ formatNumber(pages) }}</span>
    <button type="button" :disabled="page === pages" @click="$emit('turn', page + 1)">بعدی</button>
  </nav>
</template>

<style scoped>
nav { display: flex; align-items: center; justify-content: center; gap: 16px; padding-top: 24px; }
button { min-height: 48px; min-width: 88px; border-radius: var(--round-control); background: var(--tint); font-weight: 700; }
@media (hover: hover) { button:hover:enabled { background: var(--tint-deep); } }
</style>
