<script setup lang="ts" generic="T extends { slug: string }">
/** `most` is how many stand in a row on a wide window; `size` says how narrow one may get before the row shows fewer. */
const { items, size = 'card', most = 6 } = defineProps<{ items: readonly T[], label: string, size?: 'story' | 'card' | 'mini' | 'wide', most?: number }>()
defineSlots<{ default(props: { item: T }): unknown }>()

/** A finger, the wheel, the keyboard and the bar underneath scroll it by themselves; this lets a mouse pull it too. */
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
  <div class="carousel" :class="size">
    <ul
      ref="track" :class="{ loose: isLoose }" :style="{ '--most': most }" :aria-label="label" tabindex="0"
      @pointerdown="press" @pointermove="pull" @pointerup="release" @pointerleave="release" @click.capture="swallow" @dragstart.prevent
    >
      <li v-for="item in items" :key="item.slug">
        <slot :item="item" />
      </li>
    </ul>
  </div>
</template>

<style scoped>
/* A row shows whole items only, at any width: --fit is how many of them have room in the row itself, not in the window.
   What is left over scrolls in, and after a resize the row still begins with a whole item */
.carousel { container-type: inline-size; min-width: 0; }
ul {
  --between: max(10px, 16 * var(--u)); --row: min(var(--fit), var(--most));
  display: grid; grid-auto-flow: column; grid-auto-columns: calc((100% - (var(--row) - 1) * var(--between)) / var(--row)); gap: var(--between);
  overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 12px;
  scrollbar-width: thin; scrollbar-color: var(--bar, var(--tint-deep)) transparent;
}
.loose { scroll-snap-type: none; cursor: grabbing; user-select: none; }
li { scroll-snap-align: start; min-width: 0; display: grid; grid-template-columns: minmax(0, 1fr); }

.card ul { --fit: 2; }
@container (width >= 310px) { .card ul { --fit: 3; } }
@container (width >= 500px) { .card ul { --fit: 4; } }
@container (width >= 650px) { .card ul { --fit: 5; } }
@container (width >= 790px) { .card ul { --fit: 6; } }
.wide ul { --fit: 2; }
@container (width >= 520px) { .wide ul { --fit: 3; } }
@container (width >= 700px) { .wide ul { --fit: 4; } }
.mini ul { --between: calc(10 * var(--f)); --fit: 1; padding-bottom: 8px; }
@container (width >= 370px) { .mini ul { --fit: 2; } }
@container (width >= 560px) { .mini ul { --fit: 3; } }
.story ul { --between: calc(8 * var(--f)); --fit: 4; padding-bottom: 4px; scrollbar-width: none; }
@container (width >= 400px) { .story ul { --fit: 5; } }
@container (width >= 480px) { .story ul { --fit: 6; } }
@container (width >= 560px) { .story ul { --fit: 7; } }
@container (width >= 640px) { .story ul { --fit: 8; } }
@container (width >= 720px) { .story ul { --fit: 9; } }
@container (width >= 800px) { .story ul { --fit: 10; } }
@container (width >= 880px) { .story ul { --fit: 12; } }
@container (width >= 1020px) { .story ul { --fit: 14; } }
</style>
