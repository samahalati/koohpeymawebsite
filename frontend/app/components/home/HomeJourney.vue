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
  <section id="journey" ref="track" class="track" aria-label="یک روز در کوه، سه‌بعدی">
    <div class="view on-dark" :style="{ '--open': opening }">
      <div class="window">
        <template v-if="status !== 'ready'">
          <img v-for="({ id }, i) in STOPS" :key="id" class="still" :class="{ shown: i === active }" :src="assetUrl(`/journey/${id}/still.webp`)" alt="" loading="lazy">
        </template>
        <canvas :key="key" ref="canvas" :class="status" role="img" :aria-label="`${stop.place}: ${stop.title}`" />
        <Transition name="rise" mode="out-in">
          <div v-if="isOpening" class="opening">
            <h2>یک روز در کوه</h2>
            <p>اسکرول کن و واردش شو</p>
          </div>
          <div v-else :key="stop.id" class="story">
            <h3>{{ stop.title }}</h3>
            <p>{{ stop.text }}</p>
          </div>
        </Transition>
        <p class="clock"><b>{{ stop.time }}</b><span>{{ stop.place }}</span></p>
        <ol class="stops">
          <li v-for="({ id, place }, i) in STOPS" :key="id">
            <button type="button" :aria-current="i === active ? 'step' : undefined" @click="goTo(i)">{{ place }}</button>
          </li>
        </ol>
        <button type="button" class="skip" @click="skip">رد شدن به فروشگاه</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.track { position: relative; height: 750vh; margin-top: var(--gap-section); }
.view { --edge: calc((1 - var(--open)) * 7vh); --side: calc((1 - var(--open)) * 5vw); position: sticky; top: 0; height: 100vh; height: 100dvh; z-index: 21; background: var(--paper); }
.window { position: absolute; inset: 0; overflow: hidden; background: var(--tint); color: #fff; clip-path: inset(var(--edge) var(--side) round calc((1 - var(--open)) * 28px)); }
canvas, .still { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
canvas { opacity: 0; transition: opacity 0.8s; cursor: grab; touch-action: pan-y; }
canvas:active { cursor: grabbing; }
canvas.ready { opacity: 1; }
.still { opacity: 0; transition: opacity 0.7s; }
.still.shown { opacity: 1; }
/* the words stand on solid plates, so every photo keeps its own light */
.opening, .story { position: absolute; right: calc(clamp(0px, 4vw, 64px) + var(--side)); top: 46%; translate: 0 -50%; padding: 26px 32px 28px; background: var(--ink); pointer-events: none; }
h2 { font-size: clamp(34px, 4.6vw, 70px); font-weight: 700; line-height: 1.4; }
.opening p { margin-top: 6px; font-size: 18px; color: var(--accent); }
.story { width: min(430px, 84vw); }
h3 { font-size: clamp(25px, 2.7vw, 40px); font-weight: 700; }
.story p { margin-top: 8px; font-size: clamp(16px, 1.3vw, 19px); color: #dbe8e9; }
.clock { position: absolute; left: var(--side); bottom: calc(clamp(24px, 5vh, 52px) + var(--edge)); padding: 16px 26px 14px clamp(20px, 4vw, 60px); background: var(--accent); color: var(--ink); line-height: 1; }
.clock b { display: block; font: 700 clamp(38px, 4.6vw, 68px)/1 var(--display); }
.clock span { display: block; margin-top: 10px; font-size: 16px; font-weight: 600; }
.stops { position: absolute; right: calc(clamp(0px, 4vw, 64px) + var(--side)); bottom: calc(clamp(24px, 5vh, 52px) + var(--edge)); display: flex; background: var(--ink); }
.stops button { min-height: 52px; padding: 0 18px; font-size: 15px; color: #c9dcde; }
.stops button:hover { color: #fff; }
.stops [aria-current] { background: var(--brand); color: #fff; font-weight: 700; }
.skip { position: absolute; top: calc(18px + var(--edge)); left: calc(clamp(18px, 3vw, 40px) + var(--side)); min-height: 46px; padding: 0 20px; border-radius: var(--round-control); background: var(--ink); font-size: 14px; font-weight: 600; }
.skip:hover { background: var(--brand); }
.rise-enter-active, .rise-leave-active { transition: opacity 0.3s, transform 0.3s; }
.rise-enter-from { opacity: 0; transform: translateY(26px); }
.rise-leave-to { opacity: 0; transform: translateY(-18px); }
@media (max-width: 820px) {
  .opening, .story { right: var(--side); top: calc(84px + var(--edge)); translate: none; padding: 18px 22px 20px; }
  .stops { right: var(--side); left: var(--side); bottom: var(--edge); justify-content: space-between; }
  .stops button { flex: 1; padding: 0 4px; font-size: 13px; }
  .clock { bottom: calc(66px + var(--edge)); padding: 12px 18px; }
}
</style>
