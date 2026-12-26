<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

defineProps<{ products: ProductCard[] }>()
</script>

<template>
  <ul class="grid"><li v-for="product in products" :key="product.slug"><ProductCard :product="product" /></li></ul>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 214px), 1fr)); gap: 38px 20px; }
@media (max-width: 520px) { .grid { grid-template-columns: 1fr 1fr; gap: 28px 12px; } }
li { display: grid; min-width: 0; }
</style>
