<script setup lang="ts">
import type { ModelStage } from '#components'
import type { ProductCard } from '~/types/shop'

const { product } = defineProps<{ product: ProductCard }>()
const viewer = useTemplateRef<InstanceType<typeof ModelStage>>('viewer')
const colors = computed(() => optionsOf(product, 'color')), sizes = computed(() => optionsOf(product, 'size')), color = ref(colors.value[0]?.label ?? '')
watch(color, label => void viewer.value?.stage?.useVariant(colors.value.findIndex(each => each.label === label)))
</script>

<template>
  <section class="page section">
    <div class="banner on-dark">
      <div class="text">
        <h2>{{ product.kind }} {{ product.name }}</h2>
        <p>{{ product.summary }}<template v-if="sizes.length">، سایز {{ sizes[0]!.label }} تا {{ sizes.at(-1)!.label }}</template></p>
        <UiSwatches v-if="colors.length" v-model="color" :colors="colors" />
        <div class="row"><UiPrice :price="product.price" :final-price="product.final_price" /><UiButton :to="`/product/${product.slug}`" tone="white">{{ choiceLabel(product) || 'خرید' }}</UiButton></div>
      </div>
      <ModelStage ref="viewer" class="shoe" :model="product.model_url!" :label="`نمای سه‌بعدی ${product.kind} ${product.name}`" :tilt="0.12" :shadow="false">
        <template #poster><ProductPicture :image="product.images[0]" alt="" /></template>
      </ModelStage>
    </div>
  </section>
</template>

<style scoped>
.banner { display: grid; grid-template-columns: 1fr 1.25fr; align-items: center; min-height: 380px; padding-inline-start: clamp(22px, 5vw, 72px); border-radius: var(--round-l); background: var(--brand); color: #fff; }
.text { padding-block: 34px; }
h2 { font-size: clamp(25px, 2.8vw, 40px); }
p { margin: 6px 0 16px; }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 26px; margin-top: 20px; }
.row :deep(b) { font-size: 22px; }
.row :deep(s), .row :deep(small) { color: #dbe8e9; }
/* taller than the banner, so the shoe stands out of its edges */
.shoe { height: 520px; margin-block: -90px -70px; }
@media (max-width: 760px) { .banner { grid-template-columns: 1fr; padding: 0 22px 22px; } .shoe { order: -1; height: 380px; margin-block: -60px -50px; } .text { padding-block: 0 10px; } }
</style>
