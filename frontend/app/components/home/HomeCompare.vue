<script setup lang="ts">
import type { Product } from '~/types/shop'

/** A real comparison to start from: a few products of one kind, and what every one of them states about itself. */
const { products } = defineProps<{ products: Product[] }>()
const compare = useCompareStore()
const rows = computed(() => (products[0]?.facts ?? []).map(({ label }) => ({ label, values: products.map(({ facts }) => facts.find(fact => fact.label === label)?.value) }))
  .filter(({ values }) => values.every(Boolean)))

async function start() {
  compare.slugs.filter(slug => !products.some(product => product.slug === slug)).forEach(compare.toggle)
  products.filter(({ slug }) => !compare.has(slug)).forEach(({ slug }) => compare.toggle(slug))
  await navigateTo('/compare')
}
</script>

<template>
  <section v-if="products.length > 1" class="page section">
    <header><h2>مقایسهٔ کوله‌ها</h2><button type="button" class="link" @click="start">جدول کامل</button></header>
    <table>
      <thead><tr><td /><th v-for="product in products" :key="product.slug" scope="col"><NuxtLink :to="`/product/${product.slug}`"><span><ProductPicture :image="product.images[0]" alt="" /></span>{{ product.name }}</NuxtLink></th></tr></thead>
      <tbody>
        <tr><th scope="row">نوع</th><td v-for="product in products" :key="product.slug">{{ product.kind }}</td></tr>
        <tr v-for="row in rows" :key="row.label"><th scope="row">{{ row.label }}</th><td v-for="(value, i) in row.values" :key="i">{{ value }}</td></tr>
        <tr><th scope="row">قیمت</th><td v-for="product in products" :key="product.slug"><UiPrice :price="product.final_price" :final-price="product.final_price" /></td></tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
header { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 8px; }
h2 { font-size: var(--size-title); }
table { width: 100%; border-collapse: collapse; table-layout: fixed; }
th, td { padding: 8px 0 8px clamp(4px, 1vw, 12px); font-size: var(--size-m); text-align: start; vertical-align: baseline; }
thead td, tbody th { width: clamp(44px, 12vw, 160px); font-weight: 400; color: var(--muted); }
tbody tr { border-top: 1px solid var(--line); }
thead th { font-weight: 600; vertical-align: bottom; }
@media (hover: hover) { thead a:hover { color: var(--brand); } }
thead span { display: block; height: max(72px, 110 * var(--u)); margin-bottom: 4px; }
thead span :deep(img) { object-position: 100% 100%; }
</style>
