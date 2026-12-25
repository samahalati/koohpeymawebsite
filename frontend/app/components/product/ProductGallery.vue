<script setup lang="ts">
import { ChevronLeft, ChevronRight, Rotate3d, ZoomIn, ZoomOut } from '@lucide/vue'
import type { ModelStage, SpinStage } from '#components'
import type { Product } from '~/types/shop'

const { product } = defineProps<{ product: Product }>()
const model = useTemplateRef<InstanceType<typeof ModelStage>>('model'), spin = useTemplateRef<InstanceType<typeof SpinStage>>('spin')
const viewer = computed(() => model.value?.stage ?? spin.value?.stage)
/** Index of the photo on show; the 3D view comes first where there is one. */
const shown = ref<number | '3d'>(product.has_3d ? '3d' : 0)
const name = computed(() => `${product.kind} ${product.name}`)
</script>

<template>
  <div class="gallery">
    <div class="frame">
      <template v-if="shown === '3d'">
        <ModelStage v-if="product.model_url" ref="model" class="viewer" :model="product.model_url" :label="`نمای سه‌بعدی ${name}`">
          <template #poster><ProductPicture :image="product.images[0]" alt="" /></template>
        </ModelStage>
        <SpinStage v-else ref="spin" class="viewer" :frames="product.spin" :label="`نمای ۳۶۰ درجهٔ ${name}`" />
        <!-- its place is kept while the view loads, so the product does not jump -->
        <div class="tools">
          <template v-if="viewer">
            <button type="button" aria-label="چرخش به راست" @click="viewer.turn(-0.5)"><ChevronRight :size="20" /></button>
            <button type="button" aria-label="نزدیک‌تر" @click="viewer.zoom(1.25)"><ZoomIn :size="20" /></button>
            <span>بکش تا بچرخد</span>
            <button type="button" aria-label="دورتر" @click="viewer.zoom(0.8)"><ZoomOut :size="20" /></button>
            <button type="button" aria-label="چرخش به چپ" @click="viewer.turn(0.5)"><ChevronLeft :size="20" /></button>
          </template>
        </div>
      </template>
      <ProductPicture v-else class="still" :image="product.images[shown]" :alt="name" />
    </div>
    <div class="row">
      <ul v-if="product.images.length > 1 || product.has_3d" class="thumbs">
        <li v-if="product.has_3d"><button type="button" aria-label="نمای سه‌بعدی" :aria-pressed="shown === '3d'" @click="shown = '3d'"><Rotate3d :size="28" /></button></li>
        <li v-for="(image, i) in product.images" :key="image.url">
          <button type="button" :aria-label="`عکس ${formatNumber(i + 1)}`" :aria-pressed="shown === i" @click="shown = i"><ProductPicture :image="image" alt="" /></button>
        </li>
      </ul>
      <ModelColours v-if="shown === '3d'" :viewer="model" />
    </div>
  </div>
</template>

<style scoped>
.gallery { display: grid; gap: 16px; min-width: 0; }
/* the frame and the small photos under it fit on one screen together */
.frame { display: grid; grid-template: minmax(0, 1fr) auto / minmax(0, 1fr); height: clamp(340px, min(42vw, 100svh - 270px), 540px); border-radius: var(--round-l); background: var(--tint); overflow: hidden; }
.still { min-height: 0; }
.viewer { min-height: 0; }
.viewer :deep(.poster), .still { padding: clamp(12px, 3vw, 36px); }
.tools { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 66px; padding: 4px 12px 16px; font-size: 14px; }
.tools button { width: 46px; height: 46px; display: grid; place-items: center; border-radius: 50%; background: #fff; }
.tools button:hover { background: var(--accent); }
.row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.thumbs { display: flex; flex-wrap: wrap; gap: 10px; }
.thumbs button { width: 76px; height: 76px; display: grid; place-items: center; padding: 8px; border: 1.5px solid var(--line); border-radius: var(--round-s); }
.thumbs svg { color: var(--brand); }
.thumbs [aria-pressed='true'] { border-color: var(--brand); box-shadow: inset 0 0 0 1px var(--brand); }
@media (max-width: 860px) { .frame { height: clamp(340px, 100svh - 330px, 460px); } }
</style>
