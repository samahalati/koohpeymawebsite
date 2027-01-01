<script setup lang="ts">
import type { Product } from '~/types/shop'

const { $shop } = useNuxtApp()
const compare = useCompareStore(), cart = useCartStore()
const { data: products, status } = useListedProducts('compare', () => compare.slugs, slugs => Promise.all(slugs.map(slug => $shop.product(slug))))

/** Every fact any of them has, those they share first, so the useful comparisons are on top. */
const rows = computed(() => {
  const labels = [...new Set(products.value.flatMap(product => product.facts.map(fact => fact.label)))]
  const cells = labels.map(label => ({ label, values: products.value.map(product => product.facts.find(fact => fact.label === label)?.value ?? '') }))
  const filled = (row: (typeof cells)[number]) => row.values.filter(Boolean).length
  return cells.sort((a, b) => filled(b) - filled(a))
})
/** The one being added, if any. */
const buying = ref('')
async function buy(product: Product) {
  if (product.options.length) return void navigateTo(`/product/${product.slug}`)
  if (buying.value) return
  buying.value = product.slug
  try {
    await cart.add(product.slug)
    cart.isOpen = true
  }
  finally { buying.value = '' }
}
const table = useTemplateRef<HTMLElement>('table')
</script>

<template>
  <div class="page">
    <PageTitle title="مقایسه" :text="`تا ${formatNumber(compare.limit)} کالا را کنار هم ببین.`" />
    <div v-if="products.length" class="table">
      <div ref="table" class="scroll" tabindex="0" role="region" aria-label="جدول مقایسه">
        <table>
          <thead>
            <tr>
              <td />
              <th v-for="product in products" :key="product.slug" scope="col">
                <button type="button" class="drop" :aria-label="`برداشتن ${product.name} از مقایسه`" @click="compare.toggle(product.slug)"><UiIcon name="close" :size="18" /></button>
                <span class="picture"><ProductPicture :image="product.images[0]" alt="" /></span>
                <NuxtLink :to="`/product/${product.slug}`">{{ product.kind }} {{ product.name }}</NuxtLink>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr><th scope="row">قیمت</th><td v-for="product in products" :key="product.slug"><UiPrice :price="product.price" :final-price="product.final_price" /></td></tr>
            <tr><th scope="row">امتیاز</th><td v-for="product in products" :key="product.slug"><UiRating :rating="product.rating" /></td></tr>
            <tr v-for="row in rows" :key="row.label"><th scope="row">{{ row.label }}</th><td v-for="(value, i) in row.values" :key="i">{{ value || 'نوشته نشده' }}</td></tr>
            <tr><th scope="row"><span class="visually-hidden">خرید</span></th><td v-for="product in products" :key="product.slug"><UiButton :disabled="!product.stock" :busy="buying === product.slug" wait="کمی صبر کن…" @click="buy(product)">{{ choiceLabel(product) || 'خرید' }}</UiButton></td></tr>
          </tbody>
        </table>
      </div>
      <UiArrows :row="table" :count="products.length" />
    </div>
    <UiNotice v-else-if="compare.isKnown && !compare.slugs.length" icon="compare" title="چیزی برای مقایسه نیست" text="روی نشان ترازو، زیر قلب هر کالا، بزن تا به این جدول بیاید."><UiButton to="/shop">انتخاب کالا</UiButton></UiNotice>
    <p v-else role="status" class="coming">{{ status === 'error' ? 'جدول بارگذاری نشد. صفحه را تازه کن.' : 'در حال آوردن کالاها…' }}</p>
  </div>
</template>

<style scoped>
.table { --middle: calc(0.5 * max(84px, 130 * var(--u)) + 14 * var(--f)); position: relative; }
/* the goods are as wide as lets a whole number of them stand beside the names of the rows: four, or three on a phone */
.scroll { --names: clamp(56px, 35px + 6.95vw, 130px); container-type: inline-size; overflow-x: auto; scrollbar-width: none; scroll-snap-type: x mandatory; scroll-padding-inline-start: var(--names); }
table { --row: 3; }
@container (width >= 420px) { table { --row: 4; } }
table { border-collapse: collapse; width: 100%; font-size: var(--size-m); }
th, td { padding: calc(14 * var(--f)) max(4px, 18 * var(--u)); text-align: start; vertical-align: top; overflow-wrap: anywhere; min-width: min(190px, (100cqw - var(--names)) / var(--row)); }
thead th { scroll-snap-align: start; }
tbody tr { border-top: 1px solid var(--line); }
tbody th, thead td { position: sticky; right: 0; z-index: 1; min-width: var(--names); width: var(--names); background: var(--paper); font-weight: 600; }
thead th { position: relative; font-weight: 700; }
thead th a { display: inline-block; padding-block: 2px; }
.scroll .button { height: auto; min-height: var(--control); padding-block: 6px; padding-inline: max(10px, 20 * var(--u)); line-height: 1.4; white-space: normal; }
.picture { display: block; height: max(84px, 130 * var(--u)); margin-bottom: 10px; }
.picture :deep(img) { object-position: 100% 100%; }
.drop { position: absolute; top: calc(8 * var(--u)); left: calc(8 * var(--u)); width: max(34px, 44 * var(--u)); height: max(34px, 44 * var(--u)); display: grid; place-items: center; border-radius: var(--round-control); background: var(--surface); }
@media (hover: hover) { .drop:hover { background: var(--tint); } }
</style>
