<script setup lang="ts">
/** Photos taken around a product, turned by dragging. Offers the same controls as a 3D model does. */
const { frames, label } = defineProps<{ frames: string[], label: string }>()
const host = useTemplateRef<HTMLElement>('host'), canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const images = shallowRef<HTMLImageElement[]>([]), isReady = ref(false)
/** One full turn on its own takes this many seconds. */
const TURN = 14
let position = 0, target = 0, scale = 1, drawn = '', request = 0, last = 0
let isIdle = true, isVisible = false, grabbedAt = 0
let watcher: IntersectionObserver | undefined

const wrap = (index: number) => ((Math.round(index) % frames.length) + frames.length) % frames.length

async function load() {
  const mine = frames
  isReady.value = false
  const loaded = await Promise.all(mine.map(async (url) => {
    const image = new Image()
    image.src = assetUrl(url)
    await image.decode().catch(() => undefined)
    return image
  }))
  if (mine !== frames) return
  images.value = loaded.filter(image => image.naturalWidth)
  isReady.value = images.value.length > 0
  drawn = ''
}

function draw() {
  const sheet = canvas.value, image = images.value[wrap(position)]
  if (!sheet || !image) return
  const ratio = Math.min(devicePixelRatio, 2), width = Math.round(sheet.clientWidth * ratio), height = Math.round(sheet.clientHeight * ratio)
  const state = [image.src, width, height, scale].join()
  if (state === drawn || !width) return
  drawn = state
  Object.assign(sheet, { width, height })
  const fit = Math.min(width / image.naturalWidth, height / image.naturalHeight) * scale
  const size = [image.naturalWidth * fit, image.naturalHeight * fit] as const
  sheet.getContext('2d')!.drawImage(image, (width - size[0]) / 2, (height - size[1]) / 2, ...size)
}

function loop(now: number) {
  request = requestAnimationFrame(loop)
  const delta = Math.min(0.1, (now - last) / 1000)
  last = now
  if (isIdle) target += frames.length / TURN * delta
  position += (target - position) * (1 - Math.exp(-delta * 14))
  draw()
}
function run(visible: boolean) {
  if (visible === isVisible) return
  isVisible = visible
  cancelAnimationFrame(request)
  if (!visible) return
  if (!images.value.length) void load()
  last = performance.now()
  request = requestAnimationFrame(loop)
}

function grab(event: PointerEvent) {
  isIdle = false
  grabbedAt = event.clientX
  canvas.value!.setPointerCapture(event.pointerId)
}
function drag(event: PointerEvent) {
  if (!canvas.value!.hasPointerCapture(event.pointerId)) return
  // across the whole width is one full turn
  target -= (event.clientX - grabbedAt) / canvas.value!.clientWidth * frames.length
  grabbedAt = event.clientX
}

const controls = {
  /** Turn by an angle in radians, like the 3D stage. */
  turn(angle: number) {
    isIdle = false
    target += angle / (2 * Math.PI) * frames.length
  },
  zoom(factor: number) {
    isIdle = false
    scale = Math.min(2.2, Math.max(1, scale * factor))
  },
}
/** Without a mouse or a finger, the arrow keys turn it. */
function onKey(event: KeyboardEvent) {
  const by = { ArrowLeft: 0.35, ArrowRight: -0.35 }[event.key]
  if (!by) return
  event.preventDefault()
  controls.turn(by)
}
defineExpose({ stage: computed(() => (isReady.value ? controls : undefined)) })

watch(() => frames, () => { if (isVisible) void load() })
onMounted(() => {
  isIdle = !matchMedia('(prefers-reduced-motion: reduce)').matches
  watcher = new IntersectionObserver(([entry]) => run(entry!.isIntersecting), { rootMargin: '20%' })
  watcher.observe(host.value!)
})
onBeforeUnmount(() => {
  watcher?.disconnect()
  run(false)
})
</script>

<template>
  <div ref="host" class="spin">
    <img v-if="!isReady && frames[0]" :src="assetUrl(frames[0])" alt="">
    <canvas ref="canvas" role="img" tabindex="0" :aria-label="`${label}؛ با کلیدهای چپ و راست می‌چرخد`" @keydown="onKey" @pointerdown="grab" @pointermove="drag" />
  </div>
</template>

<style scoped>
.spin { position: relative; }
img, canvas { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
/* a vertical swipe still scrolls the page */
canvas { cursor: grab; touch-action: pan-y; }
canvas:active { cursor: grabbing; }
</style>
