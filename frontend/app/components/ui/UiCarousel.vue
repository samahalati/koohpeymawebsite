<script setup lang="ts" generic="T extends { slug: string }">
defineProps<{ items: readonly T[], label: string }>()
defineSlots<{ default(props: { item: T }): unknown }>()

/** A finger, the wheel, the keyboard and the bar underneath scroll it by themselves; this lets a mouse pull it too. */
const track = useTemplateRef<HTMLElement>('track'), isPulled = ref(false)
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
  isPulled.value = true
  track.value!.scrollLeft = start - by
}
function release() {
  isDown = false
  // the click that ends a pull comes after this, and must not open a product
  setTimeout(() => { isPulled.value = false })
}
const swallow = (event: MouseEvent) => {
  if (!isPulled.value) return
  event.preventDefault()
  event.stopPropagation()
}
</script>

<template>
  <ul
    ref="track" class="carousel" :class="{ pulled: isPulled }" :aria-label="label" tabindex="0"
    @pointerdown="press" @pointermove="pull" @pointerup="release" @pointerleave="release" @click.capture="swallow" @dragstart.prevent
  >
    <li v-for="item in items" :key="item.slug">
      <slot :item="item" />
    </li>
  </ul>
</template>

<style scoped>
.carousel {
  --item-gap: max(10px, 16 * var(--u));
  display: grid; grid-auto-flow: column; grid-auto-columns: var(--item, max(118px, (100% - 5 * var(--item-gap)) / 6)); gap: var(--item-gap);
  overflow-x: auto; scroll-snap-type: x proximity; padding-bottom: 12px; scroll-padding-inline: 2px;
  scrollbar-width: thin; scrollbar-color: var(--bar, var(--tint-deep)) transparent;
}
.pulled { scroll-snap-type: none; cursor: grabbing; user-select: none; }
li { scroll-snap-align: start; min-width: 0; display: grid; }
</style>
