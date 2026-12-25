<script setup lang="ts">
import { ArrowDown, Move3d } from '@lucide/vue'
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
        <div class="shade" />
        <Transition name="rise" mode="out-in">
          <div v-if="isOpening" class="opening">
            <h2>یک روز در کوه</h2>
            <p><ArrowDown :size="20" />اسکرول کن و واردش شو</p>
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
        <p v-if="status === 'ready'" class="hint"><Move3d :size="18" />بکش تا زاویه عوض شود</p>
        <button type="button" class="skip" @click="skip">رد شدن به فروشگاه</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.track { position: relative; height: 750vh; margin-top: var(--gap-section); }
.view { --edge: calc((1 - var(--open)) * 7vh); position: sticky; top: 0; height: 100vh; height: 100dvh; z-index: 21; background: var(--paper); }
.window { position: absolute; inset: 0; overflow: hidden; background: var(--tint); color: #fff; clip-path: inset(var(--edge) calc((1 - var(--open)) * 5vw) round calc((1 - var(--open)) * 56px)); }
canvas, .still { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
canvas { opacity: 0; transition: opacity 0.8s; cursor: grab; touch-action: pan-y; }
canvas:active { cursor: grabbing; }
canvas.ready { opacity: 1; }
.still { opacity: 0; transition: opacity 0.7s; }
.still.shown { opacity: 1; }
.shade { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(to left, rgb(from var(--ink) r g b / 0.74), rgb(from var(--ink) r g b / 0.42) 24%, transparent 48%), linear-gradient(to top, rgb(from var(--ink) r g b / 0.62), transparent 32%); }
.opening, .story { position: absolute; right: clamp(20px, 7vw, 110px); top: 46%; translate: 0 -50%; pointer-events: none; text-shadow: 0 2px 24px rgb(from var(--ink) r g b / 0.5); }
h2 { font-size: clamp(38px, 5.4vw, 82px); font-weight: 700; line-height: 1.4; }
.opening p { display: flex; align-items: center; gap: 10px; margin-top: 14px; font-size: 18px; }
.story { width: min(400px, 78vw); }
h3 { font-size: clamp(27px, 3vw, 44px); font-weight: 700; }
.story p { margin-top: 10px; font-size: clamp(16px, 1.3vw, 19px); }
.clock { position: absolute; left: clamp(20px, 5vw, 76px); bottom: calc(clamp(24px, 5vh, 52px) + var(--edge)); line-height: 1; }
.clock b { display: block; font: 300 clamp(50px, 7vw, 104px)/1 var(--display); }
.clock span { display: block; margin-top: 12px; font-size: 16px; }
.stops { position: absolute; right: clamp(20px, 7vw, 110px); bottom: calc(clamp(24px, 5vh, 52px) + var(--edge)); display: flex; }
.stops button { min-height: 44px; padding: 0 16px; border-top: 2px solid rgb(255 255 255 / 0.4); font-size: 15px; color: rgb(255 255 255 / 0.88); transition: border-color 0.3s; }
.stops button:hover { border-color: #fff; }
.stops [aria-current] { border-color: var(--accent); color: #fff; font-weight: 700; }
.hint { position: absolute; top: calc(26px + var(--edge)); right: clamp(20px, 7vw, 110px); display: flex; align-items: center; gap: 8px; font-size: 14px; pointer-events: none; }
.skip { position: absolute; top: calc(18px + var(--edge)); left: clamp(20px, 5vw, 76px); min-height: 44px; padding: 0 20px; border-radius: 99px; background: rgb(from var(--ink) r g b / 0.6); font-size: 14px; }
.skip:hover { background: var(--brand); }
.rise-enter-active, .rise-leave-active { transition: opacity 0.3s, transform 0.3s; }
.rise-enter-from { opacity: 0; transform: translateY(26px); }
.rise-leave-to { opacity: 0; transform: translateY(-18px); }
@media (max-width: 820px) {
  .shade { background: linear-gradient(rgb(from var(--ink) r g b / 0.76), rgb(from var(--ink) r g b / 0.5) 26%, transparent 46%), linear-gradient(to top, rgb(from var(--ink) r g b / 0.8), transparent 34%); }
  .opening, .story { top: calc(88px + var(--edge)); translate: none; }
  .stops { right: 8px; left: 8px; bottom: calc(16px + var(--edge)); justify-content: space-between; }
  .stops button { padding: 0 5px; font-size: 13px; }
  .clock { left: auto; right: 20px; bottom: calc(82px + var(--edge)); }
}
</style>
