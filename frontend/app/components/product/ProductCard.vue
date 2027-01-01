<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

/** `eager` for a card on the first screen of its page. */
const { product } = defineProps<{ product: ProductCard, eager?: boolean }>()
const { buy, isBuying } = useProductActions(() => product)
const colors = computed(() => optionsOf(product, 'color')), sizes = computed(() => optionsOf(product, 'size'))
const choose = computed(() => choiceLabel(product))
</script>

<template>
  <article class="card">
    <div class="stand">
      <span class="photos" :class="{ two: product.images[1] }">
        <ProductPicture :image="product.images[0]" :alt="`${product.kind} ${product.name}`" :eager="eager" />
        <ProductPicture v-if="product.images[1]" :image="product.images[1]" alt="" />
      </span>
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
      <button type="button" class="add" :disabled="!product.stock" :aria-busy="isBuying || undefined" :aria-label="choose ? `${choose} برای ${product.name}` : `افزودن ${product.name} به سبد`" :title="choose || 'افزودن به سبد'" @click="buy()"><UiIcon name="cart" :size="19" /></button>
    </footer>
  </article>
</template>

<style scoped>
.card { container-type: inline-size; position: relative; display: flex; flex-direction: column; min-width: 0; padding: var(--card-pad, 0px); border-radius: var(--round-l); background: var(--white); }
/* the picture and its distances follow the width of the card, so a small card is the large one made smaller */
.stand { position: relative; height: min(200px, 96cqi); margin-bottom: 8px; padding: min(20px, 11cqi) min(16px, 9cqi) min(16px, 8cqi); border-radius: var(--round-l); background: var(--surface); transition: background 0.15s; }
@media (hover: hover) { .card:hover .stand { background: var(--tint); } }
/* under the pointer the product comes nearer, and shows its other side when it has one */
.photos { display: grid; width: 100%; height: 100%; grid-template: minmax(0, 1fr) / minmax(0, 1fr); }
.photos > * { grid-area: 1 / 1; min-height: 0; transition: opacity 0.35s, scale 0.5s var(--ease-pop); }
.photos > :nth-child(2) { opacity: 0; }
@media (hover: hover) {
  .card:hover .photos > * { scale: 1.08; }
  .card:hover .two > :first-child { opacity: 0; }
  .card:hover .two > :nth-child(2) { opacity: 1; }
}
.discount { position: absolute; top: min(12px, 5cqi); right: min(12px, 5cqi); padding: 0 4px; border-radius: var(--round-s); background: var(--accent); color: var(--on-accent); font-weight: 700; font-size: var(--size-s); line-height: 21px; }
.marks { position: absolute; top: min(6px, 1cqi); left: min(6px, 1cqi); }
h3 { font: 600 var(--size-m)/1.6 var(--text); }
h3 span { display: block; font-weight: 400; font-size: var(--size-s); color: var(--muted); }
/* the whole card leads to the product, while its buttons stay buttons */
h3 a::after { content: ''; position: absolute; inset: 0; border-radius: inherit; }
.marks, .add { z-index: 1; }
/* one sign on a card at rest; comparing shows when the pointer is on it, or when it is on */
@media (hover: hover) {
  .marks :deep(button:last-child:not([aria-pressed='true'])) { opacity: 0; transition: opacity 0.15s; }
  .card:is(:hover, :focus-within) .marks :deep(button) { opacity: 1; }
}
.choice { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; margin-top: 4px; font-size: var(--size-s); color: var(--muted); }
.dots { display: flex; gap: 4px; }
i { width: 13px; height: 13px; border-radius: var(--round-s); }
footer { display: flex; align-items: flex-end; justify-content: space-between; gap: 4px; margin-top: auto; padding-top: 8px; }
.add { position: relative; flex: none; width: 36px; height: 36px; display: grid; place-items: center; border-radius: var(--round-control); background: var(--surface); color: var(--brand); }
/* a larger place to press, but not past the card's left edge: the last card would make its row scroll too far */
.add::before { content: ''; position: absolute; inset: -4px -4px -4px 0; }
.add[aria-busy] { background: var(--tint-deep); }
@media (hover: hover) { .add:hover:enabled { background: var(--brand); color: var(--white); } }
</style>
