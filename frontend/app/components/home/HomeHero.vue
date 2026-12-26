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
        <UiButton to="/about" tone="soft">دربارهٔ ما</UiButton>
      </div>
    </div>
    <UiStepped class="panel" lower="45%" :drop="236" />
    <div class="mountain" :class="status">
      <canvas :key="key" ref="canvas" role="img" aria-label="کوه برفی سه‌بعدی که با کشیدن زاویه‌اش عوض می‌شود" />
      <img v-if="status !== 'ready'" :src="assetUrl('/journey/peak/0-small.webp')" alt="">
    </div>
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
/* the hiker and the peak stand in front of one big stepped shape, and the new goods lie at their feet.
   The foot of the peak and the hiker's legs melt into that shape, as in the shop's first version.
   --unit is one pixel of the full layout: on a smaller window the whole picture shrinks together, so the peak never slips behind the hiker,
   and the low step keeps room for the goods */
.hero { --unit: min(1px, 92vw / 1257); --top: calc(176 * var(--unit)); position: relative; height: max(770 * var(--unit), var(--top) + 446px); margin-top: 4px; isolation: isolate; }
.panel { inset: var(--top) 0 0; }
.intro { position: absolute; top: calc(66 * var(--unit)); right: 0; width: 42%; }
h1 { font-size: var(--size-hero); font-weight: 700; line-height: 1.7; }
.intro p { margin: 10px 0 22px; max-width: 46ch; color: var(--muted); font-size: var(--size-l); }
.actions { display: flex; flex-wrap: wrap; gap: 10px 18px; }
.mountain { position: absolute; left: 0; top: 0; width: 55%; height: calc(660 * var(--unit)); mask: linear-gradient(#000 58%, transparent 88%), linear-gradient(90deg, transparent 12%, #000 28% 84%, transparent); mask-composite: intersect; }
.mountain canvas { width: 100%; height: 100%; cursor: grab; opacity: 0; transition: opacity 0.8s; touch-action: pan-y; }
.mountain canvas:active { cursor: grabbing; }
.mountain.ready canvas { opacity: 1; }
.mountain img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.hiker { position: absolute; left: 1%; bottom: 0; height: calc(100% - 58 * var(--unit)); width: auto; max-width: none; pointer-events: none; mask: linear-gradient(#000 78%, transparent 92%); }
.fresh { position: absolute; inset: auto 22px 10px; }
.fresh h2 { margin-bottom: 14px; font: 700 var(--size-l)/1.6 var(--text); }
.fresh > ul { --item: calc((100% - 48px) / 4); --item-gap: 16px; }

@media (max-width: 1180px) { .fresh > ul { --item: minmax(250px, 1fr); } }
/* on a narrow screen the words come first, then the picture with the goods on the same ground */
@media (max-width: 900px) {
  .hero { height: auto; display: grid; grid-template-columns: minmax(0, 1fr); }
  .intro { position: static; width: auto; padding-block: 18px 0; }
  .panel { inset: auto 0 0; height: 620px; border-radius: 34px; clip-path: none !important; }
  .mountain { position: relative; width: min(100%, 640px); height: 480px; margin-top: -10px; }
  .hiker { left: max(0px, 100% - 730px); bottom: 176px; height: 430px; }
  .fresh { position: relative; inset: auto; margin-top: 26px; padding: 0 16px 8px; min-width: 0; }
}
@media (max-width: 560px) {
  .mountain { height: 400px; }
  .hiker { height: 350px; left: -8px; }
  .panel { height: 540px; }
}
</style>
