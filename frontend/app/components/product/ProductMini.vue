<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

defineProps<{ product: ProductCard }>()
</script>

<template>
  <NuxtLink :to="`/product/${product.slug}`" class="mini">
    <span class="picture"><ProductPicture :image="product.images[0]" alt="" /></span>
    <span class="text">
      <b>{{ product.name }}</b>
      <span class="kind">{{ product.kind }}</span>
      <UiPrice :price="product.final_price" :final-price="product.final_price" />
    </span>
  </NuxtLink>
</template>

<style scoped>
.mini { display: flex; align-items: center; gap: calc(8 * var(--f)); padding: calc(8 * var(--f)) calc(8 * var(--f)); background: var(--mini, var(--white)); border-radius: var(--round-s); min-width: 0; }
@media (hover: hover) { .mini:hover b { color: var(--brand); } }
.picture { flex: 0 0 max(42px, 52 * var(--u)); height: max(46px, 58 * var(--u)); }
.text { display: grid; min-width: 0; line-height: 1.55; font-size: var(--size-m); white-space: nowrap; }
.kind { font-size: var(--size-s); color: var(--muted); overflow: hidden; text-overflow: ellipsis; }
</style>
