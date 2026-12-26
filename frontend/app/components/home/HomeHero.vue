<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

defineProps<{ products: ProductCard[] }>()

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const { status, key } = useStage(canvas, async (element) => {
  const { PeakScene } = await import('~/three/PeakScene')
  const scene = new PeakScene(element)
  await scene.load()
  return scene
})
</script>

<template>
  <section class="page hero">
    <div class="intro">
      <h1>کوله، کفش و چادر برای کوه</h1>
      <p>مشخصات هر کالا در صفحهٔ خودش نوشته شده و بعضی‌ها را می‌شود از هر طرف چرخاند.</p>
      <div class="actions">
        <UiButton to="/shop">دیدن کالاها</UiButton>
      </div>
    </div>
    <i class="high" />
    <div class="mountain" :class="status">
      <canvas :key="key" ref="canvas" role="img" aria-label="کوه برفی سه‌بعدی که با کشیدن زاویه‌اش عوض می‌شود" />
      <img v-if="status !== 'ready'" :src="assetUrl('/journey/peak/0-small.webp')" alt="">
    </div>
    <i class="low" />
    <img class="hiker" :src="assetUrl('/scenes/hiker.webp')" alt="کوهنوردی با کولهٔ بزرگ و کاپشن" fetchpriority="high">
    <div class="fresh">
      <h2>تازه‌رسیده‌ها</h2>
      <UiCarousel :items="products" label="تازه‌رسیده‌ها">
        <template #default="{ item }"><ProductMini :product="item" /></template>
      </UiCarousel>
    </div>
  </section>
</template>

<style scoped>
/* A ground in two steps, flat all over. The peak stands on the high one and behind the low one, whose edge hides its foot; the hiker stands in front of both.
   --step is where the low part begins, --goods its height. Nothing fades: every edge is the edge of a shape */
.hero {
  --step: max(286 * var(--u), 216px); --goods: calc(140 * var(--f)); --side: 55%; --round: 12px;
  position: relative; height: calc(var(--step) + var(--goods)); margin-top: 12px; overflow: hidden; border-radius: var(--round); isolation: isolate;
}
.high, .low { position: absolute; background: var(--tint); }
.high { inset: calc(78 * var(--u)) auto 0 0; width: var(--side); border-radius: var(--round); }
.low { inset: var(--step) 0 0; border-radius: 0 var(--round) var(--round); }
.intro { position: absolute; bottom: calc(100% - var(--step)); right: 0; width: 42%; height: var(--step); display: flex; flex-direction: column; justify-content: center; }
h1 { font: 700 var(--size-hero)/1.55 var(--display); }
.intro p { margin: 6px 0 calc(16 * var(--f)); max-width: 42ch; color: var(--muted); font-size: clamp(12px, 11.2px + 0.27vw, 15px); }
.mountain { position: absolute; left: 0; top: 0; width: var(--side); height: var(--step); overflow: hidden; }
.mountain canvas { position: absolute; left: 0; top: 0; width: max(100%, 290px); max-width: none; height: calc(500 * var(--u)); min-height: 130%; cursor: grab; opacity: 0; transition: opacity 0.4s; touch-action: pan-y; }
.mountain canvas:active { cursor: grabbing; }
.mountain.ready canvas { opacity: 1; }
/* the same photo, standing exactly where the 3D peak will appear */
.mountain img { position: absolute; left: max(16.2%, 49px); top: max(250 * var(--u), 65%); width: max(90.9%, 264px); max-width: none; translate: 0 -30%; }
.hiker { position: absolute; left: min(1%, 1vw - 26px + 2.2vw); top: 0; height: calc(560 * var(--u)); min-height: 100%; width: auto; max-width: none; pointer-events: none; }
.fresh { position: absolute; inset: calc(var(--step) + 12 * var(--f)) calc(16 * var(--f)) auto 36%; }
.fresh h2 { margin-bottom: 8px; font: 600 var(--size-m)/1.6 var(--text); }
.fresh > ul { --item-gap: calc(10 * var(--f)); --item: max(150px, (100% - 2 * var(--item-gap)) / 3); padding-bottom: 8px; }
</style>
