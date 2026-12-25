<script setup lang="ts">
import { ChevronLeft, ChevronRight, Rotate3d, ZoomIn, ZoomOut } from '@lucide/vue'
import type { ModelStage } from '#components'
import type { Product } from '~/types/shop'

const { product } = defineProps<{ product: Product }>()
const viewer = useTemplateRef<InstanceType<typeof ModelStage>>('viewer')
/** Index of the photo on show; the 3D view comes first where there is one. */
const shown = ref<number | '3d'>(product.model_url ? '3d' : 0)
const name = computed(() => `${product.kind} ${product.name}`)
</script>

<template>
  <div class="gallery">
    <div class="frame">
      <template v-if="shown === '3d' && product.model_url">
        <ModelStage ref="viewer" class="viewer" :model="product.model_url" :label="`نمای سه‌بعدی ${name}`">
          <template #poster><ProductPicture :image="product.images[0]" alt="" /></template>
        </ModelStage>
        <div v-if="viewer?.stage" class="tools">
          <button type="button" aria-label="چرخش به راست" @click="viewer.stage.turn(-0.5)"><ChevronRight :size="20" /></button>
          <button type="button" aria-label="نزدیک‌تر" @click="viewer.stage.zoom(1.25)"><ZoomIn :size="20" /></button>
          <span>بکش تا بچرخد</span>
          <button type="button" aria-label="دورتر" @click="viewer.stage.zoom(0.8)"><ZoomOut :size="20" /></button>
          <button type="button" aria-label="چرخش به چپ" @click="viewer.stage.turn(0.5)"><ChevronLeft :size="20" /></button>
        </div>
      </template>
      <ProductPicture v-else class="photo" :image="product.images[shown as number]" :alt="name" />
    </div>
    <div class="row">
      <ul v-if="product.images.length > 1 || product.model_url" class="thumbs">
        <li v-if="product.model_url"><button type="button" aria-label="نمای سه‌بعدی" :aria-pressed="shown === '3d'" @click="shown = '3d'"><Rotate3d :size="28" /></button></li>
        <li v-for="(image, i) in product.images" :key="image.url">
          <button type="button" :aria-label="`عکس ${formatNumber(i + 1)}`" :aria-pressed="shown === i" @click="shown = i"><ProductPicture :image="image" alt="" /></button>
        </li>
      </ul>
      <ModelColours v-if="shown === '3d'" :viewer="viewer" />
    </div>
  </div>
</template>

<style scoped>
.gallery { display: grid; gap: 16px; min-width: 0; }
.frame { position: relative; height: clamp(330px, 42vw, 540px); border-radius: var(--round-l); background: var(--tint); overflow: hidden; }
.viewer { height: 100%; }
.viewer :deep(.poster), .photo { padding: clamp(20px, 5vw, 60px); }
.photo { mix-blend-mode: multiply; }
.tools { position: absolute; inset: auto 16px 16px; display: flex; align-items: center; justify-content: center; gap: 10px; font-size: 14px; pointer-events: none; }
.tools button { width: 46px; height: 46px; display: grid; place-items: center; border-radius: 50%; background: #fff; pointer-events: auto; }
.tools button:hover { background: var(--accent); }
.row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
.thumbs { display: flex; flex-wrap: wrap; gap: 10px; }
.thumbs button { width: 76px; height: 76px; display: grid; place-items: center; padding: 8px; border: 1.5px solid var(--line); border-radius: var(--round-s); }
.thumbs svg { color: var(--brand); }
.thumbs [aria-pressed='true'] { border-color: var(--brand); box-shadow: inset 0 0 0 1px var(--brand); }
</style>
