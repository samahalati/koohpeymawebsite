<script setup lang="ts" generic="T extends { slug: string }">
/** `most` is how many stand in a row on a wide window; `size` says how narrow one may get before the row shows fewer. */
const { items, size = 'card', most = 6 } = defineProps<{ items: readonly T[], label: string, size?: 'story' | 'card' | 'mini' | 'wide', most?: number }>()
defineSlots<{ default(props: { item: T }): unknown }>()

/** A finger, the wheel, the keys and the two arrows scroll it; this lets a mouse pull it too. */
const track = useTemplateRef<HTMLElement>('track'), isPulled = ref(false), isLoose = ref(false)
let from = 0, start = 0, isDown = false

function press(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || event.button) return
  isDown = true
  from = event.clientX
  start = track.value!.scrollLeft
}
function pull(event: PointerEvent) {
  if (!isDown) return
  const by = event.clientX - from
  // a few pixels are still a click
  if (!isPulled.value && Math.abs(by) < 6) return
  isPulled.value = isLoose.value = true
  track.value!.scrollLeft = start - by
}
function release() {
  isDown = false
  if (isPulled.value) settle()
  // the click that ends a pull comes after this, and must not open a product
  setTimeout(() => { isPulled.value = false })
}
/** Glide to the nearest item before the row holds its items in place again, or it would jump there. */
function settle() {
  const row = track.value!, edge = row.getBoundingClientRect().right
  const off = [...row.children].map(item => item.getBoundingClientRect().right - edge)
  row.scrollBy({ left: off.reduce((best, by) => (Math.abs(by) < Math.abs(best) ? by : best)), behavior: 'smooth' })
  setTimeout(() => { isLoose.value = isDown && isPulled.value }, 450)
}
const swallow = (event: MouseEvent) => {
  if (!isPulled.value) return
  event.preventDefault()
  event.stopPropagation()
}
</script>

<template>
  <div class="carousel" :class="size" :style="{ '--most': most }">
    <ul
      ref="track" :class="{ loose: isLoose }" :aria-label="label" tabindex="0"
      @pointerdown="press" @pointermove="pull" @pointerup="release" @pointerleave="release" @click.capture="swallow" @dragstart.prevent
    >
      <li v-for="item in items" :key="item.slug">
        <slot :item="item" />
      </li>
    </ul>
    <UiArrows :row="track" :count="items.length" />
  </div>
</template>

<style scoped>
/* A row shows whole items only, at any width: --fit is how many of them have room in the row itself, not in the window.
   What is left over scrolls in, and after a resize the row still begins with a whole item */
.carousel { container-type: inline-size; position: relative; min-width: 0; }
.carousel > * { --between: max(10px, 16 * var(--u)); --row: min(var(--fit), var(--most)); --item: calc((100cqi - (var(--row) - 1) * var(--between)) / var(--row)); }
ul {
  display: grid; grid-auto-flow: column; grid-auto-columns: var(--item); gap: var(--between);
  overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 4px; scrollbar-width: none;
}
.loose { scroll-snap-type: none; cursor: grabbing; user-select: none; }
li { scroll-snap-align: start; min-width: 0; display: grid; grid-template-columns: minmax(0, 1fr); }

/* the arrows stand on the pictures; on a card below its two marks */
.card > * { --middle: 95px; --fit: 2; }
@container (width >= 310px) { .card > * { --fit: 3; } }
@container (width >= 500px) { .card > * { --fit: 4; } }
@container (width >= 650px) { .card > * { --fit: 5; } }
@container (width >= 790px) { .card > * { --fit: 6; } }
.wide > * { --middle: calc(0.3 * var(--item)); --fit: 2; }
@container (width >= 520px) { .wide > * { --fit: 3; } }
@container (width >= 700px) { .wide > * { --fit: 4; } }
.mini > * { --between: calc(10 * var(--f)); --fit: 1; }
@container (width >= 370px) { .mini > * { --fit: 2; } }
@container (width >= 560px) { .mini > * { --fit: 3; } }
.story > * { --middle: max(28px, 32 * var(--u)); --between: calc(8 * var(--f)); --fit: 4; }
@container (width >= 400px) { .story > * { --fit: 5; } }
@container (width >= 480px) { .story > * { --fit: 6; } }
@container (width >= 560px) { .story > * { --fit: 7; } }
@container (width >= 640px) { .story > * { --fit: 8; } }
@container (width >= 720px) { .story > * { --fit: 9; } }
@container (width >= 800px) { .story > * { --fit: 10; } }
@container (width >= 880px) { .story > * { --fit: 12; } }
@container (width >= 1020px) { .story > * { --fit: 14; } }
</style>
