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
nav { display: flex; align-items: center; gap: 18px; padding-block: 16px; color: var(--muted); }
button { min-height: 44px; color: var(--brand); font-weight: 600; }
button:hover:enabled { text-decoration: underline; }
</style>
