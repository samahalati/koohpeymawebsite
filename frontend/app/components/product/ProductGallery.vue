<script setup lang="ts">
import type { ModelStage, SpinStage } from '#components'
import type { Product } from '~/types/shop'

/** `color` is the place of the chosen colour; a model holds its colours in the same order. */
const { product, color = 0 } = defineProps<{ product: Product, color?: number }>()
const model = useTemplateRef<InstanceType<typeof ModelStage>>('model'), spin = useTemplateRef<InstanceType<typeof SpinStage>>('spin')
const viewer = computed(() => model.value?.stage ?? spin.value?.stage)
/** Index of the photo on show; the 3D view comes first where there is one. */
const shown = ref<number | '3d'>(product.has_3d ? '3d' : 0)
const name = computed(() => `${product.kind} ${product.name}`)

/** A tap turns it one step towards the tapped side, for whoever cannot drag. A step is a twelfth of the way round. */
const STEP = Math.PI / 6
let pressed: { x: number, y: number } | undefined
const press = ({ clientX: x, clientY: y }: PointerEvent) => { pressed = { x, y } }
function release({ target, clientX, clientY }: PointerEvent) {
  const from = pressed
  pressed = undefined
  // a finger or a mouse that moved was dragging
  if (!from || !(target instanceof HTMLCanvasElement) || Math.hypot(clientX - from.x, clientY - from.y) > 6) return
  const box = target.getBoundingClientRect()
  viewer.value?.turn(clientX > box.left + box.width / 2 ? -STEP : STEP)
}

watch(() => [model.value?.stage, color] as const, ([stage, wanted], [, before]) => {
  void stage?.useVariant(wanted)
  // the photos show one colour only, so another one is looked at on the model
  if (wanted !== before && product.model_url) shown.value = '3d'
})
</script>

<template>
  <div class="gallery">
    <div class="frame" @pointerdown="press" @pointerup="release">
      <template v-if="shown === '3d'">
        <ModelStage v-if="product.model_url" ref="model" class="viewer" :model="product.model_url" :label="`نمای سه‌بعدی ${name}`">
          <template #poster><ProductPicture :image="product.images[0]" alt="" eager /></template>
        </ModelStage>
        <SpinStage v-else ref="spin" class="viewer" :frames="product.spin" :label="`نمای ۳۶۰ درجهٔ ${name}`" />
        <div v-if="viewer" class="tools">
          <button type="button" aria-label="نزدیک‌تر" @click="viewer.zoom(1.25)"><UiIcon name="zoomIn" :size="22" /></button>
          <button type="button" aria-label="دورتر" @click="viewer.zoom(0.8)"><UiIcon name="zoomOut" :size="22" /></button>
        </div>
      </template>
      <ProductPicture v-else class="still" :image="product.images[shown]" :alt="name" eager />
    </div>
    <div class="row">
      <ul v-if="product.images.length > 1 || product.has_3d" class="thumbs" :style="{ '--count': product.images.length + Number(product.has_3d) }">
        <li v-if="product.has_3d"><button type="button" aria-label="نمای سه‌بعدی" :aria-pressed="shown === '3d'" @click="shown = '3d'"><UiIcon name="turn" :size="28" /></button></li>
        <li v-for="(image, i) in product.images" :key="image.url">
          <button type="button" :aria-label="`عکس ${formatNumber(i + 1)}`" :aria-pressed="shown === i" @click="shown = i"><ProductPicture :image="image" alt="" /></button>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.gallery { display: grid; gap: 16px; min-width: 0; }
/* the height follows the width of the window alone: a window made lower must not change the picture */
.frame { display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); position: relative; height: clamp(230px, 154px + 19.5vw, 420px); border-radius: var(--round-l); background: var(--surface); overflow: hidden; }
.still { min-height: 0; }
.viewer { min-height: 0; }
.viewer :deep(.poster), .still { padding: clamp(8px, 2.6vw, 36px); }
.tools { position: absolute; inset: auto auto calc(14 * var(--u)) calc(14 * var(--u)); display: grid; gap: calc(8 * var(--u)); }
.tools button { width: var(--control); height: var(--control); display: grid; place-items: center; border-radius: var(--round-control); background: var(--white); }
@media (hover: hover) { .tools button:hover { background: var(--tint); } }
.row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
/* the small photos share one line and get smaller with it, instead of the last one falling to a line of its own */
.thumbs { --between: max(6px, 10 * var(--u)); flex: 0 1 calc(var(--count) * (max(40px, 76 * var(--u)) + var(--between)) - var(--between)); display: grid; grid-template-columns: repeat(auto-fit, minmax(39px, 1fr)); gap: var(--between); }
.thumbs button { width: 100%; aspect-ratio: 1; display: grid; place-items: center; padding: calc(8 * var(--f)); border-radius: var(--round-l); background: var(--surface); }
@media (hover: hover) { .thumbs button:hover { background: var(--tint); } }
.thumbs [aria-pressed='true'], .thumbs [aria-pressed='true']:hover { background: var(--tint-deep); }
</style>
