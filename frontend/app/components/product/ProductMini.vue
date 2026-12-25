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
.mini { display: flex; align-items: center; gap: 14px; padding: 12px 14px; background: #fff; border-radius: var(--round-m); min-width: 0; transition: box-shadow 0.25s, transform 0.25s; }
.mini:hover { box-shadow: var(--lift); transform: translateY(-3px); }
.picture { flex: 0 0 76px; height: 84px; }
.text { display: grid; min-width: 0; line-height: 1.6; }
.kind { font-size: 14px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
