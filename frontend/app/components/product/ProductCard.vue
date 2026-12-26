<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

const { product } = defineProps<{ product: ProductCard }>()
const { buy } = useProductActions(() => product)
const colors = computed(() => optionsOf(product, 'color')), sizes = computed(() => optionsOf(product, 'size'))
const choose = computed(() => choiceLabel(product))
</script>

<template>
  <article class="card">
    <div class="stand">
      <ProductPicture :image="product.images[0]" :alt="`${product.kind} ${product.name}`" />
      <span v-if="product.discount_percent" class="discount"><span class="visually-hidden">تخفیف</span>٪{{ formatCount(product.discount_percent) }}</span>
      <ProductMarks :product="product" class="marks" />
    </div>
    <h3><NuxtLink :to="`/product/${product.slug}`">{{ product.name }}<span>{{ product.kind }}</span></NuxtLink></h3>
    <p v-if="choose" class="choice">
      <span v-if="colors.length" class="dots"><i v-for="{ label, swatch } in colors" :key="label" :style="{ background: swatch }" /><span class="visually-hidden">{{ formatNumber(colors.length) }} رنگ</span></span>
      <span v-if="sizes.length">سایز {{ sizes[0]!.label }} تا {{ sizes.at(-1)!.label }}</span>
    </p>
    <footer>
      <UiPrice :price="product.price" :final-price="product.final_price" />
      <button type="button" class="add" :disabled="!product.stock" :aria-label="choose ? `${choose} برای ${product.name}` : `افزودن ${product.name} به سبد`" :title="choose || 'افزودن به سبد'" @click="buy()"><UiIcon name="cart" :size="19" /></button>
    </footer>
  </article>
</template>

<style scoped>
.card { container-type: inline-size; position: relative; display: flex; flex-direction: column; min-width: 0; padding: var(--card-pad, 0px); border-radius: var(--round-l); background: #fff; }
.stand { position: relative; height: 236px; margin-bottom: 14px; padding: 30px 22px 22px; border-radius: var(--round-l); background: var(--surface); transition: background 0.15s; }
@media (hover: hover) { .card:hover .stand { background: var(--tint); } }
.discount { position: absolute; top: 12px; right: 12px; padding: 0 8px; border-radius: var(--round-s); background: var(--accent); font-weight: 700; font-size: var(--size-s); line-height: 26px; }
.marks { position: absolute; top: 6px; left: 6px; }
h3 { font: 700 var(--size-l)/1.6 var(--text); }
h3 span { display: block; font-weight: 400; font-size: var(--size-s); color: var(--muted); }
/* the whole card leads to the product, while its buttons stay buttons */
h3 a::after { content: ''; position: absolute; inset: 0; border-radius: inherit; }
.marks, .add { z-index: 1; }
/* one sign on a card at rest; comparing shows when the pointer is on it, or when it is on */
@media (hover: hover) {
  .marks :deep(button:last-child:not([aria-pressed='true'])) { opacity: 0; transition: opacity 0.15s; }
  .card:is(:hover, :focus-within) .marks :deep(button) { opacity: 1; }
}
.choice { display: flex; align-items: center; gap: 10px; margin-top: 6px; font-size: var(--size-s); color: var(--muted); }
.dots { display: flex; gap: 4px; }
i { width: 16px; height: 16px; border-radius: var(--round-s); }
footer { display: flex; align-items: flex-end; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 12px; }
.add { position: relative; flex: none; width: var(--control); height: var(--control); display: grid; place-items: center; border-radius: var(--round-control); background: var(--brand); color: #fff; }
@media (hover: hover) { .add:hover:enabled { background: var(--brand-deep); } }
/* two in a row on a phone: the basket button moves onto the picture and the price gets the whole width; comparing is on the product's own page */
@container (max-width: 200px) {
  .stand { height: 176px; padding: 26px 14px 34px; }
  .discount { top: 8px; right: 8px; }
  .marks { top: 2px; left: 2px; }
  .marks :deep(button:last-child) { display: none; }
  .add { position: absolute; top: calc(176px - 50px); left: 6px; width: 44px; height: 44px; }
}
</style>
