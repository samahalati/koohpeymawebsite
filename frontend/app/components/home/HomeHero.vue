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
    <UiStepped class="panel" lower="45%" drop="var(--drop)" />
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
/* the hiker and the peak stand in front of one big stepped shape, the words stand over its low part, and the new goods lie at their feet.
   The foot of the peak and the hiker's legs melt into that shape, as in the shop's first version.
   --drop leaves room for the words, --goods for the row of goods, and --lift raises the hiker where that row is large beside them, so the picture is the same on a phone and on a desk */
.hero {
  --top: calc(176 * var(--u)); --drop: calc(clamp(180px, 157.6px + 5.74vw, 236px) + max(0px, 390px - 100vw)); --goods: clamp(158px, 151px + 1.75vw, 175px); --lift: max(0px, 122px - 8.95vw);
  position: relative; height: max(770 * var(--u), var(--top) + var(--drop) + var(--goods)); margin-top: 4px; isolation: isolate;
}
.panel { inset: var(--top) 0 0; }
.intro { position: absolute; top: calc(66 * var(--u)); right: 0; width: 44%; }
h1 { font-size: var(--size-hero); font-weight: 700; line-height: 1.6; }
.intro p { margin: calc(10 * var(--f)) 0 calc(20 * var(--f)); max-width: 46ch; color: var(--muted); font-size: clamp(12.5px, 10.3px + 0.564vw, 18px); line-height: 1.75; }
.actions { display: flex; flex-wrap: wrap; gap: 10px max(5px, 18 * var(--u)); }
.actions .button { padding-inline: max(6px, 28 * var(--u)); }
.mountain { position: absolute; --aside: clamp(0px, 50.4px - 3.69vw, 36px); left: var(--aside); top: 0; width: calc(55% - var(--aside) / 2); height: max(660 * var(--u), 62%); mask: linear-gradient(#000 58%, transparent 88%), linear-gradient(90deg, transparent 12%, #000 28% 80%, transparent); mask-composite: intersect; }
.mountain canvas { width: 100%; height: 100%; cursor: grab; opacity: 0; transition: opacity 0.8s; touch-action: pan-y; }
.mountain canvas:active { cursor: grabbing; }
.mountain.ready canvas { opacity: 1; }
.mountain img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.hiker { position: absolute; left: 1%; bottom: var(--lift); height: calc(100% - 58 * var(--u) - var(--lift)); width: auto; max-width: none; pointer-events: none; mask: linear-gradient(#000 78%, transparent 92%); }
.fresh { position: absolute; inset: auto calc(22 * var(--f)) calc(10 * var(--f)); }
.fresh h2 { margin-bottom: calc(14 * var(--f)); font: 700 var(--size-l)/1.6 var(--text); }
.fresh > ul { --item-gap: calc(16 * var(--f)); --item: max(158px, (100% - 3 * var(--item-gap)) / 4); }
</style>
