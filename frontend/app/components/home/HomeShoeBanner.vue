<script setup lang="ts">
import type { ModelStage } from '#components'
import type { ProductCard } from '~/types/shop'

const { product } = defineProps<{ product: ProductCard }>()
const { buy } = useProductActions(() => product)
const viewer = useTemplateRef<InstanceType<typeof ModelStage>>('viewer')
</script>

<template>
  <section class="page section">
    <div class="banner on-dark">
      <img class="rope" :src="assetUrl('/scenes/rope.webp')" alt="" loading="lazy">
      <div class="text">
        <h2>{{ product.kind }} {{ product.name }}</h2>
        <p>بگیر و بچرخانش؛ کف، پاشنه و دوخت را از نزدیک ببین.</p>
        <div class="row">
          <UiButton tone="white" @click="buy()">خرید</UiButton>
          <ModelColours :viewer="viewer" />
        </div>
      </div>
      <ModelStage ref="viewer" class="shoe" :model="product.model_url!" :label="`نمای سه‌بعدی ${product.kind} ${product.name}`" :tilt="0.12" :shadow="false">
        <template #poster><ProductPicture :image="product.images[0]" alt="" /></template>
      </ModelStage>
    </div>
  </section>
</template>

<style scoped>
.banner { position: relative; display: grid; grid-template-columns: 1fr 1.15fr; align-items: center; min-height: 300px; padding-inline-start: clamp(22px, 6vw, 84px); border-radius: var(--round-l); background: var(--ink); color: #fff; isolation: isolate; }
.rope { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; object-fit: cover; border-radius: inherit; opacity: 0.32; mix-blend-mode: luminosity; }
.text { padding-block: 34px; }
h2 { font-size: clamp(23px, 2.5vw, 34px); }
p { margin: 6px 0 20px; color: rgb(255 255 255 / 0.85); }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; }
.row :deep(.button) { min-width: 130px; }
/* taller than the banner, so the shoe stands out of its edges */
.shoe { height: 480px; margin-block: -100px -80px; }
@media (max-width: 760px) { .banner { grid-template-columns: 1fr; padding: 0 22px 22px; } .shoe { order: -1; height: 400px; margin-block: -84px -72px; } .text { padding-block: 0 10px; } }
</style>
