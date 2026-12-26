<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

const { products } = defineProps<{ products: ProductCard[] }>()

/** A place whose product the shop no longer sells is left out. */
const places = computed(() => PLACES.flatMap((place) => {
  const product = products.find(({ slug }) => slug === place.product)
  return product ? [{ ...place, product }] : []
}))
const chosen = ref(0)
const place = computed(() => places.value[chosen.value] ?? places.value[0])
const placing = computed(() => {
  const photo = place.value?.photo
  if (!photo) return undefined
  const [x, y, width] = photo.box
  return { '--width': photo.width, '--ratio': photo.aspect, '--top': photo.top, '--edge': photo.edge, '--x': x, '--y': y, '--part': width }
})
</script>

<template>
  <section class="page">
    <div class="stage">
      <Transition name="wipe">
        <div :key="place?.id" class="scene" :style="placing">
          <div class="photo">
            <img v-if="place?.photo" :src="assetUrl(place.photo.src)" :alt="place.alt" fetchpriority="high">
            <HeroPeak v-else />
          </div>
        </div>
      </Transition>
      <div class="panel">
        <h1>کوله، کفش و چادر برای کوه</h1>
        <Transition name="turn" mode="out-in">
          <div v-if="place" :key="place.id" class="gear">
            <NuxtLink :to="`/product/${place.product.slug}`" class="picture" tabindex="-1" aria-hidden="true"><ProductPicture :image="place.product.images[0]" alt="" /></NuxtLink>
            <h2>{{ place.product.kind }} {{ place.product.name }}</h2>
            <UiPrice :price="place.product.price" :final-price="place.product.final_price" />
            <UiButton :to="`/product/${place.product.slug}`">دیدن {{ place.gear }}</UiButton>
          </div>
        </Transition>
      </div>
      <!-- the same person as in the photo, on the same spot, but over the panel's edge -->
      <Transition name="step">
        <div :key="place?.id" class="out" :style="placing">
          <img v-if="place?.photo" :src="assetUrl(place.photo.cut)" alt="">
          <img v-else class="hiker" :src="assetUrl('/scenes/hiker.webp')" :alt="place?.alt">
        </div>
      </Transition>
    </div>
    <div class="places on-dark" role="group" aria-label="کجا می‌روی؟">
      <button v-for="({ id, name, gear }, i) in places" :key="id" type="button" :aria-pressed="i === chosen" @click="chosen = i"><b>{{ name }}</b><span>{{ gear }}</span></button>
    </div>
  </section>
</template>

<style scoped>
/* A photo on the left, a plain panel on the right, and the person in the photo stands over the edge between them.
   The photo and its cut-out are placed by the same numbers, so they always meet. --lean moves both off the panel in a narrow window, where the panel needs its room */
.stage {
  --height: max(500 * var(--u), 390px); --panel: max(38%, 176px); --lean: clamp(0px, (1366px - 100vw) * 0.05, 40px);
  position: relative; height: var(--height); margin-top: 12px; overflow: hidden; border-radius: 12px 12px 0 0; background: var(--surface); isolation: isolate;
}
.scene, .out { --wide: calc(var(--width) * var(--height)); position: absolute; inset: 0; }
.photo { position: absolute; inset: 0 var(--panel) 0 0; overflow: hidden; }
.photo > img, .out img { position: absolute; max-width: none; }
.photo > img { top: calc(var(--top) * var(--height)); right: calc((var(--edge) - 1) * var(--wide) + var(--lean)); width: var(--wide); }
.out { z-index: 2; pointer-events: none; }
.out img { top: calc(var(--top) * var(--height) + var(--y) * var(--wide) / var(--ratio)); right: calc(var(--panel) + (var(--edge) - var(--x) - var(--part)) * var(--wide) + var(--lean)); width: calc(var(--part) * var(--wide)); }
.out .hiker { top: 5%; right: calc(var(--panel) - 0.2 * var(--height) + 1.4 * var(--lean)); width: auto; height: 118%; }

.panel { position: absolute; inset: 0 0 0 auto; width: var(--panel); display: flex; flex-direction: column; justify-content: space-between; gap: 12px; padding: max(14px, 32 * var(--u)); padding-inline-end: 0; background: var(--surface); }
h1 { max-width: 9em; font: 300 var(--size-hero)/1.5 var(--display); }
/* the words stay over whoever steps out of the photo */
.gear { position: relative; z-index: 3; display: grid; justify-items: start; gap: 4px; max-width: max(120px, 230 * var(--u)); }
.picture { width: max(88px, 170 * var(--u)); height: max(92px, 140 * var(--u)); margin-bottom: 8px; }
.picture :deep(img) { object-position: right; }
h2 { font-size: var(--size-l); font-weight: 600; }
.gear .button { margin-top: max(8px, 12 * var(--u)); }

.places { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); border-radius: 0 0 12px 12px; overflow: hidden; background: var(--ink); color: var(--on-ink-2); }
.places button { display: grid; justify-items: start; gap: 2px; padding: max(8px, 14 * var(--u)) max(10px, 24 * var(--u)); border-top: 3px solid transparent; line-height: 1.6; text-align: start; }
.places b { font-size: var(--size-m); font-weight: 500; }
.places span { font-size: var(--size-s); }
.places [aria-pressed='true'] { border-color: var(--on-ink); background: var(--ink-2); color: #fff; }
.places [aria-pressed='true'] b { font-weight: 700; }
@media (hover: hover) { .places button:hover { background: var(--ink-2); } }

/* choosing another place draws its photo over the old one, and then the person steps out of it */
.wipe-enter-active { z-index: 1; animation: wipe 0.6s cubic-bezier(0.3, 0, 0.2, 1); }
.wipe-leave-active { animation: hold 0.6s; }
@keyframes wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
@keyframes hold { to { opacity: 1; } }
.step-enter-active { transition: opacity 0.25s 0.45s, translate 0.45s 0.4s cubic-bezier(0.2, 0.7, 0.2, 1); }
.step-enter-from { opacity: 0; translate: -18px 0; }
.step-leave-active { transition: opacity 0.12s; }
.step-leave-to { opacity: 0; }
.turn-enter-active, .turn-leave-active { transition: opacity 0.2s, translate 0.25s; }
.turn-enter-from { opacity: 0; translate: 0 10px; }
.turn-leave-to { opacity: 0; }
</style>
