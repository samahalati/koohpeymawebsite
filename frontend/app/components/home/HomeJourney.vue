<script setup lang="ts">
import { STOPS } from '~/three/journey'

const track = useTemplateRef<HTMLElement>('track'), canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const view = useTemplateRef<HTMLElement>('view')
const progress = useScrollProgress(track, view)
const active = computed(() => Math.min(STOPS.length - 1, Math.floor(progress.value * STOPS.length)))
const stop = computed(() => STOPS[active.value]!)
const isOpening = computed(() => progress.value < 0.05)
/** The view opens out of a rounded card and closes back into one. */
const opening = computed(() => Math.min(1, progress.value / 0.04, (1 - progress.value) / 0.03))

/** Photos shown while the 3D view is on its way. Each is fetched when its turn comes. */
const photos = ref([active.value])
watch(active, (index) => { if (!photos.value.includes(index)) photos.value.push(index) })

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
  scrollTo({ top: scrollY + top + (height - view.value!.offsetHeight) * (index + 0.4) / STOPS.length })
}
function skip() {
  document.getElementById('shop')?.scrollIntoView()
}
</script>

<template>
  <section id="journey" ref="track" class="track" aria-label="مسیر سه‌بعدی از دریاچه تا کمپ">
    <div ref="view" class="view on-dark" :style="{ '--open': opening }">
      <div class="window">
        <template v-if="status !== 'ready'">
          <img v-for="index in photos" :key="index" class="still" :class="{ shown: index === active }" :src="assetUrl(`/journey/${STOPS[index]!.id}/still.webp`)" alt="" loading="lazy">
        </template>
        <canvas :key="key" ref="canvas" :class="status" role="img" :aria-label="`${stop.place}: ${stop.title}`" />
        <div class="shade" />
        <Transition name="rise" mode="out-in">
          <div v-if="isOpening" class="opening">
            <h2>از دریاچه تا کمپ</h2>
            <p>با اسکرول جلو برو</p>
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
/* 100vh, not dvh: on a phone the browser's bar comes and goes while scrolling, and nothing may grow or shrink with it.
   --under is what that bar can cover */
.track { --under: calc(100vh - 100svh); position: relative; height: 620vh; margin-top: 12px; }
/* the ground is a hair short of solid: behind a solid one Chrome leaves out the top of the hero's 3D peak on screens of high density */
.view { --edge: calc((1 - var(--open)) * 7vh); --side: calc((1 - var(--open)) * 5vw); position: sticky; top: 0; height: 100vh; z-index: 21; background: rgb(from var(--paper) r g b / 0.996); }
.window { position: absolute; inset: 0; overflow: hidden; background: var(--tint); color: var(--white); clip-path: inset(var(--edge) var(--side) round calc((1 - var(--open)) * 12px)); }
canvas, .still { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
canvas { opacity: 0; transition: opacity 0.8s; cursor: grab; touch-action: pan-y; }
canvas:active { cursor: grabbing; }
canvas.ready { opacity: 1; }
.still { opacity: 0; transition: opacity 0.7s; }
.still.shown { opacity: 1; }
/* the words move with the edge by `translate`, which does not lay the page out again */
/* an even veil, the same all over: the words get their ground from the shadow around the letters */
.shade { position: absolute; inset: 0; pointer-events: none; background: rgb(from var(--black) r g b / 0.44); }
.opening, .story, .clock, .stops { text-shadow: 0 1px 3px rgb(from var(--black) r g b / 0.9); }
.opening, .story { position: absolute; right: clamp(20px, 7vw, 110px); top: 46%; translate: calc(-1 * var(--side)) -50%; pointer-events: none; }
h2 { font: 800 var(--size-hero)/1.5 var(--text); }
.opening p { margin-top: 4px; font-size: var(--size-l); }
.story { width: min(400px, 62vw); }
h3 { font-size: clamp(18px, 15px + 0.8vw, 26px); font-weight: 700; }
.story p { margin-top: 4px; font-size: var(--size-l); }
.clock { position: absolute; left: clamp(12px, 5vw, 76px); bottom: calc(clamp(24px, 5vh, 52px) + var(--under)); translate: var(--side) calc(-1 * var(--edge)); line-height: 1; }
.clock b { display: block; font: 300 clamp(26px, 19px + 1.9vw, 45px)/1 var(--text); }
.clock span { display: block; margin-top: 4px; font-size: var(--size-m); }
.stops { position: absolute; right: clamp(8px, 9.5vw - 29px, 110px); bottom: calc(clamp(24px, 5vh, 52px) + var(--under)); translate: calc(-0.4 * var(--side)) calc(-1 * var(--edge)); display: flex; }
.stops button { min-height: 44px; padding: 0 clamp(4px, 1.24vw, 16px); border-top: 2px solid rgb(from var(--white) r g b / 0.4); font-size: clamp(12px, 11.2px + 0.21vw, 14px); font-weight: 500; white-space: nowrap; text-shadow: inherit; transition: border-color 0.3s; }
@media (hover: hover) { .stops button:hover { border-color: var(--white); } }
.stops [aria-current] { border-color: var(--accent); color: var(--white); font-weight: 700; }
.skip { position: absolute; top: 18px; left: clamp(12px, 5vw, 76px); translate: var(--side) var(--edge); min-height: 36px; padding: 0 16px; border-radius: var(--round-control); background: rgb(from var(--black) r g b / 0.55); font-size: var(--size-m); }
@media (hover: hover) { .skip:hover { background: var(--ink); } }
.rise-enter-active, .rise-leave-active { transition: opacity 0.3s var(--ease-out), transform 0.3s var(--ease-out); }
.rise-enter-from { opacity: 0; transform: translateY(26px); }
.rise-leave-to { opacity: 0; transform: translateY(-18px); }
</style>
