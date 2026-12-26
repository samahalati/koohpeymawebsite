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
    <div class="banner">
      <div class="text">
        <h2>{{ product.kind }} {{ product.name }}</h2>
        <p>{{ product.summary }}<template v-if="sizes.length">، سایز {{ sizes[0]!.label }} تا {{ sizes.at(-1)!.label }}</template></p>
        <UiSwatches v-if="colors.length" v-model="color" :colors="colors" />
        <div class="row"><UiPrice :price="product.price" :final-price="product.final_price" /><UiButton :to="`/product/${product.slug}`" tone="brand">{{ choiceLabel(product) || 'خرید' }}</UiButton></div>
      </div>
      <ModelStage ref="viewer" class="shoe" :model="product.model_url!" :label="`نمای سه‌بعدی ${product.kind} ${product.name}`" :tilt="0.12">
        <template #poster><ProductPicture :image="product.images[0]" alt="" /></template>
      </ModelStage>
    </div>
  </section>
</template>

<style scoped>
.banner { display: grid; grid-template-columns: 1fr 1.25fr; align-items: center; min-height: 420px; }
.text { padding-block: 34px; }
h2 { max-width: 12ch; font-size: clamp(27px, 3.4vw, 52px); }
p { margin: 6px 0 16px; color: var(--muted); }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 26px; margin-top: 20px; }
.row :deep(b) { font-size: 22px; }
.shoe { height: 480px; }
@media (max-width: 760px) { .banner { grid-template-columns: 1fr; } .shoe { order: -1; height: 320px; } .text { padding-block: 0; } }
</style>
