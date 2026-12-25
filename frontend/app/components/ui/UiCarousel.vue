<script setup lang="ts" generic="T extends { slug: string }">
defineProps<{ items: T[], label: string }>()
defineSlots<{ default(props: { item: T }): unknown }>()

const track = useTemplateRef<HTMLElement>('track')
const atStart = ref(true), atEnd = ref(false)

/** The page is right-to-left, so scrollLeft counts down from zero. Its size is all that matters. */
function measure() {
  const el = track.value
  if (!el) return
  const travelled = Math.abs(el.scrollLeft)
  atStart.value = travelled < 4
  atEnd.value = travelled + el.clientWidth > el.scrollWidth - 4
}
function move(pages: number) {
  const el = track.value!
  el.scrollBy({ left: -pages * el.clientWidth * 0.8, behavior: 'smooth' })
}
useResizeObserver(track, measure)
defineExpose({ atStart, atEnd, next: () => move(1), previous: () => move(-1) })
</script>

<template>
  <ul ref="track" class="track" :aria-label="label" tabindex="0" @scroll.passive="measure">
    <li v-for="item in items" :key="item.slug">
      <slot :item="item" />
    </li>
  </ul>
</template>

<style scoped>
.track {
  display: grid; grid-auto-flow: column; grid-auto-columns: var(--item, max(214px, (100% - 80px) / 5)); gap: var(--item-gap, 20px);
  overflow-x: auto; scroll-snap-type: x proximity; scrollbar-width: none;
  padding-block: 10px 34px; margin-block: -10px -34px;
  scroll-padding-inline: 2px;
}
.track::-webkit-scrollbar { display: none; }
li { scroll-snap-align: start; min-width: 0; display: grid; }
</style>
