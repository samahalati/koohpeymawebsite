<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

const { product } = defineProps<{ product: ProductCard }>()
const { isSaved, isCompared, toggleSaved, toggleCompare } = useProductActions(() => product)
</script>

<template>
  <div class="marks">
    <button type="button" :aria-pressed="isSaved" :aria-label="`نشان کردن ${product.name}`" title="نشان کردن" @click="toggleSaved"><UiIcon name="heart" :size="18" :filled="isSaved" /></button>
    <button type="button" :aria-pressed="isCompared" :aria-label="`مقایسهٔ ${product.name}`" title="مقایسه" @click="toggleCompare"><UiIcon name="compare" :size="18" :filled="isCompared" /></button>
  </div>
</template>

<style scoped>
.marks { display: grid; }
/* a small plate, so the sign is seen over a dark photo too; the button around it stays easy to hit */
button { width: 40px; height: 40px; padding: 5px; display: grid; place-items: center; border-radius: var(--round-control); background: none; color: var(--muted); }
@media (hover: hover) { button:hover { color: var(--ink); } }
button[aria-pressed='true'] { color: var(--brand); }
</style>
