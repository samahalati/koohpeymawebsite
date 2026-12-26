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
.mini { display: flex; align-items: center; gap: calc(14 * var(--f)); padding: calc(12 * var(--f)) calc(14 * var(--f)); background: var(--mini, #fff); border-radius: var(--round-s); min-width: 0; }
@media (hover: hover) { .mini:hover b { color: var(--brand); } }
.picture { flex: 0 0 max(48px, 76 * var(--u)); height: max(54px, 84 * var(--u)); }
.text { display: grid; min-width: 0; line-height: 1.6; }
.kind { font-size: var(--size-s); color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
