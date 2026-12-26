<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

/** A real comparison to start from: a few products of one kind, put in the table with one press. */
const { products } = defineProps<{ products: ProductCard[] }>()
const compare = useCompareStore()
async function start() {
  compare.slugs.filter(slug => !products.some(product => product.slug === slug)).forEach(compare.toggle)
  products.filter(({ slug }) => !compare.has(slug)).forEach(({ slug }) => compare.toggle(slug))
  await navigateTo('/compare')
}
</script>

<template>
  <section v-if="products.length > 1" class="page section compare on-dark">
    <div class="text">
      <h2>کدام کوله؟</h2>
      <p>وزن، حجم، جنس و قیمتشان را در یک جدول ببین. هر کالای دیگری را هم با نشان <UiIcon name="compare" :size="20" /> به جدول اضافه کن.</p>
      <UiButton tone="accent" @click="start">مقایسهٔ این {{ formatNumber(products.length) }} کوله</UiButton>
    </div>
    <ul>
      <li v-for="product in products" :key="product.slug">
        <NuxtLink :to="`/product/${product.slug}`"><ProductPicture :image="product.images[0]" alt="" /><b>{{ product.name }}</b><span>{{ product.summary }}</span></NuxtLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.compare { display: grid; grid-template-columns: 1fr 1.9fr; gap: 14px; }
.text { display: grid; align-content: center; justify-items: start; padding: 36px clamp(22px, 3vw, 44px); border-radius: var(--round-l); background: var(--ink); color: #fff; }
h2 { font-size: clamp(27px, 3vw, 42px); }
p { margin: 10px 0 24px; color: #c9dcde; }
p svg { display: inline; vertical-align: -5px; color: #fff; }
ul { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
a { display: grid; padding: 26px 18px 20px; border-radius: var(--round-l); background: var(--tint); color: var(--ink); text-align: center; }
a:hover b { color: var(--brand); }
img { height: 210px; margin-bottom: 16px; }
b { font-size: 18px; }
span { font-size: 15px; color: var(--muted); }
@media (max-width: 1000px) { .compare { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 560px) { ul { gap: 8px; } a { padding: 14px 8px; border-radius: var(--round-m); } img { height: 110px; margin-bottom: 8px; } b { font-size: 15px; } span { font-size: 13px; line-height: 1.6; } }
</style>
