<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

const { product } = defineProps<{ product: ProductCard }>()
const sizes = computed(() => optionsOf(product, 'size'))
</script>

<template>
  <section>
    <div class="banner">
      <div class="text">
        <h2>{{ product.kind }} {{ product.name }}</h2>
        <p>{{ product.summary }}<template v-if="sizes.length">، سایز {{ sizes[0]!.label }} تا {{ sizes.at(-1)!.label }}</template></p>
        <div class="row"><UiPrice :price="product.price" :final-price="product.final_price" /><UiButton :to="`/product/${product.slug}`">{{ choiceLabel(product) || 'خرید' }}</UiButton></div>
      </div>
      <NuxtLink :to="`/product/${product.slug}`" class="shoe"><ProductPicture :image="product.images[0]" :alt="`${product.kind} ${product.name}`" /></NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.banner { display: flex; flex-wrap: wrap; align-items: center; height: 100%; gap: 8px 16px; padding: max(14px, 20 * var(--u)) max(14px, 28 * var(--u)); border-radius: var(--round-l); background: var(--surface); }
.text { flex: 1 1 130px; }
h2 { font-size: var(--size-title); }
p { margin: 2px 0 12px; color: var(--muted); }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 20px; }
.shoe { flex: 1.3 1 130px; display: grid; height: max(110px, 200 * var(--u)); }
</style>
