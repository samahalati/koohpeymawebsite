<script setup lang="ts">
import { STOPS } from '~/three/journey'
import type { ProductCard } from '~/types/shop'

const { products } = defineProps<{ products: ProductCard[] }>()

const track = useTemplateRef<HTMLElement>('track'), canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const view = useTemplateRef<HTMLElement>('view')
const progress = useScrollProgress(track, view)
const active = computed(() => Math.min(STOPS.length - 1, Math.floor(progress.value * STOPS.length)))
const stop = computed(() => STOPS[active.value]!)
const product = computed(() => products.find(({ slug }) => slug === stop.value.product))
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
  scrollTo({ top: scrollY + top + (height - view.value!.offsetHeight) * (index + 0.4) / STOPS.length, behavior: 'smooth' })
}
function skip() {
  document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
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
            <div v-if="product" class="gear"><span>{{ product.kind }} {{ product.name }}<b>{{ formatNumber(product.final_price) }} تومان</b></span><UiButton :to="`/product/${product.slug}`" tone="white">دیدن کالا</UiButton></div>
          </div>
        </Transition>
        <ol class="stops">
          <li v-for="({ id, place, time }, i) in STOPS" :key="id">
            <button type="button" :aria-current="i === active ? 'step' : undefined" @click="goTo(i)"><b>{{ time }}</b>{{ place }}</button>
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
.track { --under: calc(100vh - 100svh); position: relative; height: 620vh; margin-top: 14px; }
.view { --edge: calc((1 - var(--open)) * 7vh); --side: calc((1 - var(--open)) * 5vw); position: sticky; top: 0; height: 100vh; z-index: 21; background: var(--paper); }
.window { position: absolute; inset: 0; overflow: hidden; background: var(--tint); color: #fff; clip-path: inset(var(--edge) var(--side) round calc((1 - var(--open)) * 12px)); }
canvas, .still { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
canvas { opacity: 0; transition: opacity 0.8s; cursor: grab; touch-action: pan-y; }
canvas:active { cursor: grabbing; }
canvas.ready { opacity: 1; }
.still { opacity: 0; transition: opacity 0.7s; }
.still.shown { opacity: 1; }
/* the words move with the edge by `translate`, which does not lay the page out again */
/* an even veil, the same all over: the words get their ground from the shadow around the letters */
.shade { position: absolute; inset: 0; pointer-events: none; background: rgb(0 0 0 / 0.44); }
.opening, .story, .stops { text-shadow: 0 1px 3px rgb(0 0 0 / 0.9); }
.opening, .story { position: absolute; right: clamp(20px, 7vw, 110px); bottom: calc(clamp(28px, 8vh, 76px) + var(--under)); translate: calc(-1 * var(--side)) calc(-1 * var(--edge)); }
.opening { pointer-events: none; }
h2, h3 { font: 300 var(--size-hero)/1.5 var(--display); }
.opening p { margin-top: 4px; font-size: var(--size-l); }
.story { width: min(440px, 58vw); }
.story p { margin-top: 4px; font-size: var(--size-l); }
.gear { display: flex; flex-wrap: wrap; align-items: center; gap: 10px max(14px, 24 * var(--u)); margin-top: 16px; font-size: var(--size-m); }
.gear b { display: block; font-size: var(--size-l); }
.gear .button { text-shadow: none; }
/* the day as a scale: where you are is larger */
.stops { position: absolute; left: clamp(12px, 5vw, 76px); top: 50%; translate: var(--side) -50%; border-inline-end: 1px solid rgb(255 255 255 / 0.5); }
.stops button { position: relative; display: flex; align-items: center; justify-content: flex-end; gap: 10px; width: 100%; min-height: max(44px, 58 * var(--u)); padding-inline-end: 16px; font-size: var(--size-s); white-space: nowrap; text-shadow: inherit; }
.stops button::after { content: ''; position: absolute; left: -4px; top: calc(50% - 3px); width: 7px; height: 7px; border-radius: 50%; background: #fff; }
.stops b { font: 300 var(--size-m)/1 var(--display); transition: font-size 0.3s; }
.stops [aria-current] b { font-size: clamp(20px, 15px + 1.1vw, 30px); }
.stops [aria-current]::after { scale: 1.8; }
@media (hover: hover) { .stops button:hover b { font-weight: 500; } }
.skip { position: absolute; top: 18px; left: clamp(12px, 5vw, 76px); translate: var(--side) var(--edge); min-height: 36px; padding: 0 16px; border-radius: var(--round-control); background: rgb(0 0 0 / 0.55); font-size: var(--size-m); }
@media (hover: hover) { .skip:hover { background: var(--ink); } }
.rise-enter-active, .rise-leave-active { transition: opacity 0.3s, transform 0.3s; }
.rise-enter-from { opacity: 0; transform: translateY(26px); }
.rise-leave-to { opacity: 0; transform: translateY(-18px); }
</style>
