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
nav { display: flex; align-items: center; justify-content: center; gap: 18px; padding: 14px; font-size: 14px; }
button { min-height: 44px; padding: 4px 20px; border-radius: 99px; background: var(--tint); font-weight: 600; }
button:hover:enabled { background: var(--accent-tint); }
</style>
