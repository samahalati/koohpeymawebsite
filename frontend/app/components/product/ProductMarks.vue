<script setup lang="ts">
import { Heart, Layers } from '@lucide/vue'
import type { ProductCard } from '~/types/shop'

const { product } = defineProps<{ product: ProductCard }>()
const { isSaved, isCompared, toggleSaved, toggleCompare } = useProductActions(() => product)
</script>

<template>
  <div class="marks">
    <button type="button" :aria-pressed="isSaved" :aria-label="`نشان کردن ${product.name}`" @click="toggleSaved">
      <Heart :size="20" :fill="isSaved ? 'currentColor' : 'none'" />
    </button>
    <button type="button" :aria-pressed="isCompared" :aria-label="`مقایسهٔ ${product.name}`" @click="toggleCompare">
      <Layers :size="20" />
    </button>
  </div>
</template>

<style scoped>
.marks { display: flex; margin-inline-start: -10px; }
button { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 50%; color: var(--muted); transition: color 0.2s, background 0.2s; }
button:hover { background: var(--surface); color: var(--ink); }
button[aria-pressed='true'] { color: var(--brand); }
</style>
