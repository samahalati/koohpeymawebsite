<script setup lang="ts">
import { Plus, Rotate3d } from '@lucide/vue'
import type { ProductCard } from '~/types/shop'

/** `plain` for shelves, `buy` with a button, `offer` larger with every photo of the product. */
const { product, variant = 'plain' } = defineProps<{ product: ProductCard, variant?: 'plain' | 'buy' | 'offer' }>()
const { buy } = useProductActions(() => product)
const shown = ref(0)
const picture = computed(() => product.images[shown.value] ?? product.images[0])
</script>

<template>
  <article class="card" :class="`is-${variant}`">
    <header>
      <ProductMarks :product="product" />
      <span v-if="product.discount_percent" class="discount"><span class="visually-hidden">تخفیف</span>٪{{ formatCount(product.discount_percent) }}</span>
    </header>
    <div class="picture">
      <ProductPicture :image="picture" :alt="`${product.kind} ${product.name}`" />
      <Rotate3d v-if="product.model_url" class="badge-3d" :size="22" aria-label="نمای سه‌بعدی دارد" />
    </div>
    <ul v-if="variant === 'offer'" class="thumbs">
      <li v-for="(image, i) in product.images" :key="image.url">
        <button type="button" :aria-label="`عکس ${formatNumber(i + 1)}`" :aria-pressed="i === shown" @click="shown = i" @pointerenter="shown = i">
          <ProductPicture :image="image" alt="" />
        </button>
      </li>
    </ul>
    <h3><NuxtLink :to="`/product/${product.slug}`">{{ product.name }}<span>{{ product.kind }}</span></NuxtLink></h3>
    <footer>
      <template v-if="variant === 'offer'">
        <p class="meta"><span>{{ product.category.name }}</span><UiRating :rating="product.rating" /></p>
        <div class="deal"><UiPrice :price="product.price" :final-price="product.final_price" /><button class="buy" type="button" :disabled="!product.stock" @click="buy()">خرید</button></div>
      </template>
      <template v-else>
        <div class="pill">
          <UiRating v-if="variant === 'buy'" :rating="product.rating" />
          <button v-else class="add" type="button" :disabled="!product.stock" :aria-label="`افزودن ${product.name} به سبد`" @click="buy()"><Plus :size="20" /></button>
          <UiPrice :price="product.price" :final-price="product.final_price" />
        </div>
        <button v-if="variant === 'buy'" class="buy" type="button" :disabled="!product.stock" @click="buy()">خرید</button>
      </template>
    </footer>
  </article>
</template>

<style scoped>
.card {
  position: relative; display: flex; flex-direction: column; min-width: 0; padding: 12px 16px 16px;
  background: #fff; border: 1.5px solid var(--line); border-radius: var(--round-m); transition: border-color 0.25s, box-shadow 0.25s;
}
.card:hover { border-color: transparent; box-shadow: var(--lift); }
header { display: flex; justify-content: space-between; align-items: center; min-height: 44px; }
.discount { background: var(--accent); font-weight: 700; font-size: 14px; line-height: 1; padding: 8px 10px; border-radius: 10px; }
.picture { position: relative; height: 168px; margin: 6px 0 14px; transition: transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1); }
.card:hover .picture { transform: translateY(-6px) scale(1.04); }
.badge-3d { position: absolute; inset: auto 0 0 auto; color: var(--brand); }
h3 { font: 700 16px/1.6 var(--text); }
h3 span { display: block; font-weight: 400; font-size: 14px; color: var(--muted); }
/* the whole card leads to the product, while its buttons stay buttons */
h3 a::after { content: ''; position: absolute; inset: 0; border-radius: inherit; }
header :deep(button), .thumbs, .buy, .add { position: relative; z-index: 1; }
footer { margin-top: auto; padding-top: 14px; }
.pill { display: flex; align-items: center; justify-content: space-between; gap: 6px; min-height: 58px; padding: 4px; padding-inline-start: 6px; border-radius: 99px; background: var(--tint); }
.add { flex: 0 0 44px; height: 44px; display: grid; place-items: center; border-radius: 50%; transition: background 0.2s, color 0.2s; }
.add:hover:enabled { background: var(--ink); color: #fff; }
.pill .price { background: #fff; border-radius: 99px; padding: 4px 14px; min-height: 50px; justify-content: center; }
.pill :deep(b) { font-size: 15px; }
.pill :deep(small) { margin-inline-start: 3px; }
.buy { min-height: 46px; padding: 4px 24px; border-radius: 99px; background: var(--ink); color: #fff; font-weight: 600; transition: background 0.2s; }
.buy:hover:enabled { background: var(--brand); }
.is-buy { background: var(--surface); border-color: transparent; }
.is-buy .pill { background: #fff; }
.is-buy .pill .price { background: none; }
.is-buy .buy { width: 100%; margin-top: 12px; }
.is-offer { padding: 14px 20px 20px; border-color: transparent; box-shadow: var(--lift); }
.is-offer .picture { height: 190px; }
.thumbs { display: flex; gap: 6px; margin-bottom: 14px; min-height: 44px; }
.thumbs button { width: 44px; height: 44px; padding: 5px; border-radius: 10px; border: 1.5px solid var(--line); }
.thumbs button[aria-pressed='true'] { border-color: var(--brand); }
.meta { display: flex; justify-content: space-between; align-items: center; font-size: 14px; color: var(--muted); margin-bottom: 10px; }
.deal { display: flex; justify-content: space-between; align-items: center; gap: 8px; min-height: 50px; }
.is-offer .buy { background: var(--brand); border-radius: 14px; }
.is-offer .buy:hover:enabled { background: var(--ink); }
</style>
