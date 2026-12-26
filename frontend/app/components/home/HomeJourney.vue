<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

const { products } = defineProps<{ products: ProductCard[] }>()

const track = useTemplateRef<HTMLElement>('track'), films = useTemplateRef<HTMLVideoElement[]>('films')
const progress = useScrollProgress(track)
const active = computed(() => Math.min(STOPS.length - 1, Math.floor(progress.value * STOPS.length)))
const stop = computed(() => STOPS[active.value]!)
const needed = computed(() => products.find(({ slug }) => slug === stop.value.product))
const isOpening = computed(() => progress.value < 0.05)
/** The view opens out of a rounded card and closes back into one. */
const opening = computed(() => Math.min(1, progress.value / 0.04, (1 - progress.value) / 0.03))

/** Nothing is fetched before the section comes near; after that, the film on show and the one after it. */
const isLoaded = ref(false), isNear = ref(false), isPaused = ref(false), size = ref('')
let watcher: IntersectionObserver | undefined

/** Only the film on show runs, and none while the section is out of sight. */
function play() {
  films.value?.forEach((film, i) => {
    if (i !== active.value || !isNear.value || isPaused.value) film.pause()
    // a browser that saves power may refuse; then the first frame stays
    else film.play().catch(() => {})
  })
}
watch([active, isNear, isPaused, isLoaded], play, { flush: 'post' })

onMounted(() => {
  isPaused.value = matchMedia('(prefers-reduced-motion: reduce)').matches
  size.value = matchMedia('(max-aspect-ratio: 1/1)').matches ? '-m' : ''
  watcher = new IntersectionObserver(([entry]) => {
    isNear.value = entry!.isIntersecting
    isLoaded.value ||= isNear.value
  }, { rootMargin: '50%' })
  watcher.observe(track.value!)
})
onBeforeUnmount(() => watcher?.disconnect())

function goTo(index: number) {
  const { top, height } = track.value!.getBoundingClientRect()
  scrollTo({ top: scrollY + top + (height - innerHeight) * (index + 0.4) / STOPS.length, behavior: 'smooth' })
}
function skip() {
  document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <section id="journey" ref="track" class="track" aria-label="وسیله‌های لازم در پنج جای مسیر">
    <div class="view on-dark" :style="{ '--open': opening }">
      <div class="window">
        <template v-if="isLoaded">
          <video
            v-for="({ id }, i) in STOPS" :key="id" ref="films" :class="{ shown: i === active }" aria-hidden="true" muted loop playsinline
            :preload="i === active || i === active + 1 ? 'auto' : 'none'" :src="assetUrl(`/journey/${id}${size}.mp4`)" :poster="assetUrl(`/journey/${id}${size}.webp`)"
          />
        </template>
        <Transition name="rise" mode="out-in">
          <div v-if="isOpening" class="opening">
            <h2>از صبح تا شب چه لازم داری؟</h2>
            <p>پنج جای مسیر، با وسیله‌ای که آنجا به کار می‌آید.</p>
          </div>
          <div v-else :key="stop.id" class="story">
            <h3>{{ stop.title }}</h3>
            <p>{{ stop.text }}</p>
            <ProductMini v-if="needed" :product="needed" />
          </div>
        </Transition>
        <ol class="stops">
          <li v-for="({ id, place }, i) in STOPS" :key="id">
            <button type="button" :aria-current="i === active ? 'step' : undefined" @click="goTo(i)">{{ place }}</button>
          </li>
        </ol>
        <div class="tools">
          <button type="button" class="hold" :aria-label="isPaused ? 'پخش فیلم' : 'نگه داشتن فیلم'" @click="isPaused = !isPaused"><UiIcon :name="isPaused ? 'play' : 'pause'" :size="20" /></button>
          <button type="button" class="skip" @click="skip">رد کردن این بخش</button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.track { position: relative; height: 600vh; margin-top: var(--gap-section); }
.view { --edge: calc((1 - var(--open)) * 7vh); --side: calc((1 - var(--open)) * 5vw); position: sticky; top: 0; height: 100vh; height: 100dvh; z-index: 21; background: var(--paper); }
.window { position: absolute; inset: 0; overflow: hidden; background: var(--tint); color: #fff; clip-path: inset(var(--edge) var(--side) round calc((1 - var(--open)) * 12px)); }
video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 0.7s; }
video.shown { opacity: 1; }
/* the words stand on solid plates, so every photo keeps its own light */
.opening, .story { position: absolute; right: calc(clamp(0px, 4vw, 64px) + var(--side)); top: 46%; translate: 0 -50%; padding: 26px 30px 30px; border-radius: var(--round-m); background: var(--ink); pointer-events: none; }
.story .mini { margin-top: 18px; color: var(--ink); pointer-events: auto; }
h2 { max-width: 11ch; font-size: clamp(30px, 3.8vw, 58px); font-weight: 700; line-height: 1.4; }
.opening p { margin-top: 8px; font-size: 17px; color: var(--on-ink); }
.story { width: min(430px, 84vw); }
h3 { font-size: clamp(25px, 2.7vw, 40px); font-weight: 700; }
.story p { margin-top: 8px; font-size: clamp(16px, 1.3vw, 19px); color: var(--on-ink); }
.stops { position: absolute; right: calc(clamp(0px, 4vw, 64px) + var(--side)); bottom: calc(clamp(24px, 5vh, 52px) + var(--edge)); display: flex; border-radius: var(--round-control); overflow: hidden; background: var(--ink); }
.stops button { min-height: 52px; padding: 0 18px; font-size: 15px; color: var(--on-ink-2); }
.stops button:hover { color: #fff; }
.stops [aria-current] { background: var(--brand); color: #fff; font-weight: 700; }
.tools { position: absolute; top: calc(18px + var(--edge)); left: calc(clamp(18px, 3vw, 40px) + var(--side)); display: flex; flex-direction: row-reverse; gap: 8px; }
.tools button { display: grid; place-items: center; min-width: 46px; min-height: 46px; border-radius: var(--round-control); background: var(--ink); font-size: 14px; font-weight: 600; }
.tools .skip { padding: 0 20px; }
.tools button:hover { background: var(--brand); }
.rise-enter-active, .rise-leave-active { transition: opacity 0.3s, transform 0.3s; }
.rise-enter-from { opacity: 0; transform: translateY(26px); }
.rise-leave-to { opacity: 0; transform: translateY(-18px); }
@media (max-width: 820px) {
  /* under the picture's middle, so the hiker stays in view */
  .opening, .story { inset-inline: calc(12px + var(--side)); top: auto; bottom: calc(64px + var(--edge)); translate: none; width: auto; padding: 16px 18px 18px; }
  .stops { border-radius: 0; right: var(--side); left: var(--side); bottom: var(--edge); justify-content: space-between; }
  .stops button { flex: 1; padding: 0 4px; font-size: 13px; }
}
</style>
