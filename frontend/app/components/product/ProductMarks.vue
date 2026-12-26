<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

const { product } = defineProps<{ product: ProductCard }>()
const { isSaved, isCompared, toggleSaved, toggleCompare } = useProductActions(() => product)
</script>

<template>
  <div class="marks">
    <button type="button" :aria-pressed="isSaved" :aria-label="`نشان کردن ${product.name}`" title="نشان کردن" @click="toggleSaved"><UiIcon name="heart" :size="21" :filled="isSaved" /></button>
    <button type="button" :aria-pressed="isCompared" :aria-label="`مقایسهٔ ${product.name}`" title="مقایسه" @click="toggleCompare"><UiIcon name="compare" :size="21" :filled="isCompared" /></button>
  </div>
</template>

<style scoped>
.marks { display: grid; }
/* a small plate, so the sign is seen over a dark photo too; the button around it stays easy to hit */
button { width: 44px; height: 44px; padding: 5px; display: grid; place-items: center; border-radius: var(--round-control); background: var(--surface) content-box; }
@media (hover: hover) { button:hover { background-color: #fff; } }
button[aria-pressed='true'] { color: var(--brand); }
</style>
