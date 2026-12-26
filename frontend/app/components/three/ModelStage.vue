<script setup lang="ts">
const { model, label, tilt = 0, shadow = true } = defineProps<{ model: string, label: string, tilt?: number, shadow?: boolean }>()

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const variants = ref<string[]>([])
const { status, stage, key } = useStage(canvas, async (element) => {
  const { ProductScene } = await import('~/three/ProductScene')
  const scene = new ProductScene(element, { tilt, shadow })
  try { variants.value = await scene.load(model) }
  catch (error) {
    scene.dispose()
    throw error
  }
  return scene
})
/** Without a mouse or a finger, the arrow keys turn it. */
function onKey(event: KeyboardEvent) {
  const by = { ArrowLeft: 0.35, ArrowRight: -0.35 }[event.key]
  if (!by || !stage.value) return
  event.preventDefault()
  stage.value.turn(by)
}
defineExpose({ stage, variants })
</script>

<template>
  <div class="stage" :class="status">
    <canvas :key="key" ref="canvas" role="img" tabindex="0" :aria-label="`${label}؛ با کلیدهای چپ و راست می‌چرخد`" @keydown="onKey" />
    <div v-if="status !== 'ready'" class="poster"><slot name="poster" /></div>
  </div>
</template>

<style scoped>
.stage { position: relative; }
canvas { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; transition: opacity 0.6s; cursor: grab; }
canvas:active { cursor: grabbing; }
.ready canvas { opacity: 1; }
.poster { position: absolute; inset: 0; display: grid; grid-template: 100% / 100%; place-items: center; pointer-events: none; }
.poster :deep(img) { max-height: 100%; }
</style>
