<script setup lang="ts">
const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const { status, key } = useStage(canvas, async (element) => {
  const { PeakScene } = await import('~/three/PeakScene')
  const scene = new PeakScene(element)
  await scene.load()
  return scene
})
</script>

<template>
  <div class="mountain" :class="status">
    <canvas :key="key" ref="canvas" role="img" aria-label="کوه برفی سه‌بعدی که با کشیدن زاویه‌اش عوض می‌شود" />
    <img v-if="status !== 'ready'" :src="assetUrl('/journey/peak/0-small.webp')" alt="">
  </div>
</template>

<style scoped>
.mountain { position: absolute; inset: 0; overflow: hidden; background: var(--tint); }
canvas { position: absolute; left: -20%; top: 0; width: 152%; height: 166%; cursor: grab; opacity: 0; transition: opacity 0.4s; touch-action: pan-y; }
canvas:active { cursor: grabbing; }
.ready canvas { opacity: 1; }
img { position: absolute; left: 0; bottom: -45%; width: 112%; height: 125%; object-fit: cover; object-position: top; }
</style>
