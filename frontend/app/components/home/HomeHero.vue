<script setup lang="ts">
import { Backpack, Rotate3d } from '@lucide/vue'
import type { ProductCard } from '~/types/shop'

defineProps<{ products: ProductCard[] }>()

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const rail = useTemplateRef<{ atStart: boolean, atEnd: boolean, next: () => void, previous: () => void }>('rail')
const { status, key } = useStage(canvas, async (element) => {
  const { PeakScene } = await import('~/three/PeakScene')
  const scene = new PeakScene(element)
  await scene.load()
  return scene
})
function enterJourney() {
  document.getElementById('journey')?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <section class="page hero">
    <div class="intro">
      <h1>ماجراجویی <UiStar /> از همین‌جا شروع می‌شه، <mark>تجهیزاتش</mark> با ما، مسیرش با تو!</h1>
      <p>برای هر مسیر، از یک شب کمپ تا صعود قله. لوازمت را اینجا انتخاب کن و پیش از خرید، یک روز را سه‌بعدی در کوه بگذران.</p>
      <div class="actions">
        <UiButton to="/shop" arrow>بازدید از فروشگاه</UiButton>
        <UiButton to="/about" tone="quiet" arrow>درباره فروشگاه ما</UiButton>
      </div>
    </div>
    <UiStepped class="panel" lower="45%" :drop="236" :from="900" />
    <div class="mountain" :class="status">
      <canvas :key="key" ref="canvas" role="img" aria-label="کوه برفی سه‌بعدی که با کشیدن زاویه‌اش عوض می‌شود" />
      <img v-if="status !== 'ready'" :src="assetUrl('/journey/peak/0-small.webp')" alt="">
    </div>
    <img class="hiker" :src="assetUrl('/scenes/hiker.webp')" alt="کوهنوردی با کولهٔ بزرگ و کاپشن" fetchpriority="high">
    <button type="button" class="journey-link" @click="enterJourney">
      <Rotate3d :size="26" aria-hidden="true" />
      <span><b>کوه سه‌بعدی</b>بکشش، یا بزن و واردش شو</span>
    </button>
    <div class="fresh">
      <header>
        <Backpack :size="30" :stroke-width="1.5" aria-hidden="true" />
        <h2>جدیدترین محصولات هفته اخیر</h2>
        <UiArrows :at-start="rail?.atStart" :at-end="rail?.atEnd" @previous="rail?.previous()" @next="rail?.next()" />
      </header>
      <UiCarousel ref="rail" :items="products" label="جدیدترین محصولات">
        <template #default="{ item }"><ProductMini :product="item" /></template>
      </UiCarousel>
    </div>
  </section>
</template>

<style scoped>
.hero { --top: 176px; position: relative; height: 770px; margin-top: 4px; isolation: isolate; }
.panel { inset: var(--top) 0 0; }
.intro { position: absolute; top: 66px; right: 0; width: 42%; }
h1 { font-size: clamp(27px, 2.75vw, 39px); font-weight: 700; line-height: 1.75; }
h1 svg { display: inline; color: var(--accent); font-size: 0.86em; vertical-align: -0.08em; }
mark { color: inherit; background: linear-gradient(transparent 58%, var(--tint) 58% 92%, transparent 92%); }
.intro p { margin: 10px 0 22px; max-width: 46ch; color: var(--muted); }
.actions { display: flex; flex-wrap: wrap; gap: 10px 18px; }
.mountain { position: absolute; left: 0; top: 0; width: 55%; height: 660px; mask: linear-gradient(#000 58%, transparent 88%), linear-gradient(90deg, transparent, #000 14% 84%, transparent); mask-composite: intersect; }
.mountain canvas { width: 100%; height: 100%; cursor: grab; opacity: 0; transition: opacity 0.8s; touch-action: pan-y; }
.mountain canvas:active { cursor: grabbing; }
.mountain.ready canvas { opacity: 1; }
.mountain img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.hiker { position: absolute; left: 1%; bottom: 0; height: 712px; width: auto; max-width: none; pointer-events: none; mask: linear-gradient(#000 80%, transparent 97%); }
.journey-link { position: absolute; left: 31%; bottom: 214px; display: flex; align-items: center; gap: 12px; padding: 10px 20px; border-radius: 20px; background: var(--ink); color: #fff; font-size: 13px; line-height: 1.6; text-align: start; transition: background 0.2s; }
.journey-link:hover { background: var(--brand); }
.journey-link svg { color: var(--accent); }
.journey-link b { display: block; font-size: 15px; }
.fresh { position: absolute; inset: auto 22px 22px; }
.fresh header { display: flex; align-items: center; gap: 12px; width: 41%; margin-bottom: 18px; }
.fresh h2 { font: 700 17px/1.6 var(--text); }
.fresh :deep(.arrows) { margin-inline-start: auto; background: #fff; }
.fresh > ul { --item: calc((100% - 48px) / 4); --item-gap: 16px; }

@media (max-width: 1180px) { .fresh > ul { --item: minmax(250px, 1fr); } }
@media (max-width: 960px) {
  .hero { height: auto; display: grid; }
  .intro { position: static; width: auto; padding-block: 18px 0; }
  .panel { inset: auto 0 0; height: 620px; border-radius: 34px; }
  .mountain { position: relative; width: 100%; height: 480px; margin-top: -10px; }
  .hiker { left: 0; bottom: 176px; height: 430px; }
  .journey-link { left: auto; right: 16px; bottom: 262px; }
  .fresh { position: relative; inset: auto; margin-top: 26px; padding: 0 16px 18px; min-width: 0; }
  .fresh header { width: 100%; }
}
@media (max-width: 560px) {
  .mountain { height: 400px; }
  .hiker { height: 350px; left: -8px; }
  .panel { height: 540px; }
  .journey-link { padding: 9px 14px; max-width: 218px; }
  .fresh h2 { font-size: 16px; }
}
</style>
