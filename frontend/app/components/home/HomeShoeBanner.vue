<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

const { product } = defineProps<{ product: ProductCard }>()
const sizes = computed(() => optionsOf(product, 'size'))
</script>

<template>
  <section class="page section">
    <div class="banner">
      <div class="text">
        <h2>{{ product.kind }} {{ product.name }}</h2>
        <p>{{ product.summary }}<template v-if="sizes.length">، سایز {{ sizes[0]!.label }} تا {{ sizes.at(-1)!.label }}</template></p>
        <div class="row"><UiPrice :price="product.price" :final-price="product.final_price" /><UiButton :to="`/product/${product.slug}`" tone="brand">{{ choiceLabel(product) || 'خرید' }}</UiButton></div>
      </div>
      <NuxtLink :to="`/product/${product.slug}`" class="shoe"><ProductPicture :image="product.images[0]" :alt="`${product.kind} ${product.name}`" /></NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.banner { display: grid; grid-template-columns: 1fr 1.25fr; align-items: center; min-height: 420px; }
.text { padding-block: 34px; }
h2 { max-width: 12ch; font-size: var(--size-hero); }
p { margin: 6px 0 16px; color: var(--muted); }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 26px; margin-top: 20px; }
.row :deep(b) { font-size: var(--size-xl); }
.shoe { display: grid; height: 480px; }
@media (max-width: 760px) { .banner { grid-template-columns: 1fr; } .shoe { order: -1; height: 300px; } .text { padding-block: 0; } }
</style>
