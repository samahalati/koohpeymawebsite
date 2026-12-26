<script setup lang="ts">
import { STOPS } from '~/three/journey'

const track = useTemplateRef<HTMLElement>('track'), canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const progress = useScrollProgress(track)
const active = computed(() => Math.min(STOPS.length - 1, Math.floor(progress.value * STOPS.length)))
const stop = computed(() => STOPS[active.value]!)
const isOpening = computed(() => progress.value < 0.05)
/** The view opens out of a rounded card and closes back into one. */
const opening = computed(() => Math.min(1, progress.value / 0.04, (1 - progress.value) / 0.03))

const { status, stage, key } = useStage(canvas, async (element) => {
  const { JourneyScene } = await import('~/three/JourneyScene')
  const scene = new JourneyScene(element, innerWidth < 900)
  scene.progress = progress.value
  try { await scene.load() }
  catch (error) {
    scene.dispose()
    throw error
  }
  return scene
})
watch(progress, (value) => { if (stage.value) stage.value.progress = value })

function goTo(index: number) {
  const { top, height } = track.value!.getBoundingClientRect()
  scrollTo({ top: scrollY + top + (height - innerHeight) * (index + 0.4) / STOPS.length, behavior: 'smooth' })
}
function skip() {
  document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <section id="journey" ref="track" class="track" aria-label="مسیر سه‌بعدی از دریاچه تا کمپ">
    <div class="view on-dark" :style="{ '--open': opening }">
      <div class="window">
        <template v-if="status !== 'ready'">
          <img v-for="({ id }, i) in STOPS" :key="id" class="still" :class="{ shown: i === active }" :src="assetUrl(`/journey/${id}/still.webp`)" alt="" loading="lazy">
        </template>
        <canvas :key="key" ref="canvas" :class="status" role="img" :aria-label="`${stop.place}: ${stop.title}`" />
        <div class="card">
          <p class="when"><b>{{ stop.time }}</b>{{ stop.place }}</p>
          <Transition name="rise" mode="out-in">
            <div v-if="isOpening" class="words">
              <h2>از دریاچه تا کمپ</h2>
              <p>با اسکرول جلو برو</p>
            </div>
            <div v-else :key="stop.id" class="words">
              <h3>{{ stop.title }}</h3>
              <p>{{ stop.text }}</p>
            </div>
          </Transition>
          <ol>
            <li v-for="({ id, place }, i) in STOPS" :key="id">
              <button type="button" :aria-current="i === active ? 'step' : undefined" @click="goTo(i)">{{ place }}</button>
            </li>
          </ol>
        </div>
        <button type="button" class="skip" @click="skip">رد شدن به فروشگاه</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.track { position: relative; height: 750vh; margin-top: var(--gap-section); }
.view { --edge: calc((1 - var(--open)) * 7vh); --side: calc((1 - var(--open)) * 5vw); position: sticky; top: 0; height: 100vh; height: 100dvh; z-index: 21; background: var(--paper); }
.window { position: absolute; inset: 0; overflow: hidden; background: var(--tint); color: #fff; clip-path: inset(var(--edge) var(--side) round calc((1 - var(--open)) * 56px)); }
canvas, .still { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
canvas { opacity: 0; transition: opacity 0.8s; cursor: grab; touch-action: pan-y; }
canvas:active { cursor: grabbing; }
canvas.ready { opacity: 1; }
.still { opacity: 0; transition: opacity 0.7s; }
.still.shown { opacity: 1; }
/* the words have a ground of their own, so the photo behind them stays as it was taken */
.card { position: absolute; right: calc(clamp(16px, 4vw, 56px) + var(--side)); bottom: calc(clamp(16px, 5vh, 48px) + var(--edge)); width: min(468px, 100% - 32px - 2 * var(--side)); padding: 24px 26px 18px; border-radius: var(--round-l); background: var(--ink); }
.when { display: flex; align-items: baseline; gap: 12px; color: var(--on-ink-2); font-size: 15px; }
.when b { font: 700 24px/1.4 var(--display); color: var(--accent); }
.words { min-height: 128px; margin-top: 6px; }
h2, h3 { font-size: clamp(24px, 2.4vw, 34px); font-weight: 700; }
.words p { margin-top: 6px; font-size: 16px; color: var(--on-ink); }
ol { display: flex; justify-content: space-between; gap: 4px; margin: 14px -8px 0; }
ol button { min-height: 44px; padding: 0 clamp(6px, 1.6vw, 11px); border-radius: var(--round-control); font-size: 14px; white-space: nowrap; color: var(--on-ink-2); transition: background 0.2s, color 0.2s; }
ol button:hover { background: var(--ink-2); color: #fff; }
ol [aria-current], ol [aria-current]:hover { background: var(--accent); color: var(--ink); font-weight: 700; }
.skip { position: absolute; top: calc(18px + var(--edge)); left: calc(clamp(16px, 4vw, 56px) + var(--side)); min-height: 44px; padding: 0 18px; border-radius: var(--round-control); background: var(--ink); font-size: 14px; font-weight: 700; }
.skip:hover { background: var(--brand); }
.rise-enter-active, .rise-leave-active { transition: opacity 0.3s, transform 0.3s; }
.rise-enter-from { opacity: 0; transform: translateY(26px); }
.rise-leave-to { opacity: 0; transform: translateY(-18px); }
@media (max-width: 560px) {
  .card { padding: 16px 18px 10px; }
  .words { min-height: 118px; }
  .words p { font-size: 15px; }
  ol button { font-size: 13px; }
}
</style>
