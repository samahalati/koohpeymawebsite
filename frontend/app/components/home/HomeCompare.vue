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
  <section v-if="products.length > 1" class="page section compare">
    <div class="text">
      <h2>مقایسهٔ کوله‌ها</h2>
      <p>برای مقایسهٔ کالاهای دیگر، نشان ترازو را روی هر کارت بزن.</p>
      <UiButton @click="start">جدول کامل</UiButton>
    </div>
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
.compare { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2.4fr); gap: clamp(24px, 4vw, 64px); align-items: end; }
h2 { font-size: var(--size-hero); }
p { margin: 8px 0 20px; max-width: 34ch; color: var(--muted); }
table { width: 100%; border-collapse: collapse; table-layout: fixed; }
th, td { padding: 13px 0 13px 14px; text-align: start; vertical-align: baseline; }
thead td, tbody th { width: 74px; font-weight: 400; color: var(--muted); }
tbody tr { border-top: 1px solid var(--line); }
thead th { font-weight: 700; font-size: var(--size-l); vertical-align: bottom; }
@media (hover: hover) { thead a:hover { color: var(--brand); } }
thead span { display: block; height: 220px; margin-bottom: 10px; }
thead span :deep(img) { object-position: 100% 100%; }
@media (max-width: 900px) { .compare { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 560px) { thead td, tbody th { width: var(--control); } thead span { height: 118px; } th, td { padding-inline-end: 8px; font-size: var(--size-s); } thead th { font-size: var(--size-m); } td :deep(small) { display: block; } }
</style>
