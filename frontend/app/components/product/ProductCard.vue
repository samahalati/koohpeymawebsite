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
      <button type="button" class="add" :disabled="!product.stock" :aria-label="choose ? `${choose} برای ${product.name}` : `افزودن ${product.name} به سبد`" :title="choose || 'افزودن به سبد'" @click="buy()"><UiIcon name="cart" :size="22" /></button>
    </footer>
  </article>
</template>

<style scoped>
.card { position: relative; display: flex; flex-direction: column; min-width: 0; padding: var(--card-pad, 0px); border-radius: var(--round-m); background: #fff; }
.stand { position: relative; height: 236px; margin-bottom: 14px; padding: 30px 22px 22px; border-radius: var(--round-m); background: var(--surface); transition: background 0.15s; }
.card:hover .stand { background: var(--tint); }
.discount { position: absolute; top: 0; right: 16px; padding: 7px 9px 9px; background: var(--accent); font-weight: 800; font-size: 15px; line-height: 1; clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 5px), 0 100%); padding-bottom: 13px; }
.marks { position: absolute; top: 6px; left: 6px; }
h3 { font: 700 17px/1.6 var(--text); }
h3 span { display: block; font-weight: 400; font-size: 14px; color: var(--muted); }
/* the whole card leads to the product, while its buttons stay buttons */
h3 a::after { content: ''; position: absolute; inset: 0; border-radius: inherit; }
.marks, .add { z-index: 1; }
.choice { display: flex; align-items: center; gap: 10px; margin-top: 6px; font-size: 13px; color: var(--muted); }
.dots { display: flex; gap: 4px; }
i { width: 16px; height: 16px; border-radius: 4px; }
footer { display: flex; align-items: flex-end; justify-content: space-between; gap: 8px; margin-top: auto; padding-top: 12px; }
.add { position: relative; flex: none; width: 48px; height: 48px; display: grid; place-items: center; border-radius: var(--round-control); background: var(--ink); color: #fff; transition: background 0.15s; }
.add:hover:enabled { background: var(--brand); }
</style>
