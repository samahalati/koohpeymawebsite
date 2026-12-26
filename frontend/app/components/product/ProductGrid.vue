<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

defineProps<{ products: ProductCard[] }>()
</script>

<template>
  <ul class="tiles grid"><li v-for="product in products" :key="product.slug"><ProductCard :product="product" /></li></ul>
</template>

<style scoped>
.grid { --between: max(10px, 16 * var(--u)); --least: 112px; row-gap: calc(26 * var(--f)); }
li { display: grid; min-width: 0; }
</style>
