<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

defineProps<{ products: ProductCard[] }>()
</script>

<template>
  <ul v-arrive class="tiles grid"><li v-for="(product, i) in products" :key="product.slug"><ProductCard :product="product" :eager="i < 4" /></li></ul>
</template>

<style scoped>
.grid { --between: max(10px, 16 * var(--u)); --least: 112px; row-gap: calc(24 * var(--f)); }
li { display: grid; min-width: 0; }
</style>
