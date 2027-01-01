<script setup lang="ts">
/** Two round buttons over the ends of a row that scrolls sideways. One shows only while there is something on its side. `count` tells when the row got other things. */
const { row, count } = defineProps<{ row: HTMLElement | null, count: number }>()

const hasBefore = ref(false), hasAfter = ref(false)
function look() {
  if (!row) return
  // from right to left the way scrolled is negative
  const gone = Math.abs(row.scrollLeft)
  hasBefore.value = gone > 4
  hasAfter.value = row.scrollWidth - row.clientWidth - gone > 4
}
/** As far as is seen now, without what always stays in place at the start of the row. */
function go(side: 1 | -1) {
  const fixed = Number.parseFloat(getComputedStyle(row!).scrollPaddingInlineStart) || 0
  const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches
  row!.scrollBy({ left: -side * (row!.clientWidth - fixed), behavior: isCalm ? 'auto' : 'smooth' })
}

let sizes: ResizeObserver | undefined
watch(() => row, (now, before) => {
  before?.removeEventListener('scroll', look)
  sizes?.disconnect()
  if (!now) return
  now.addEventListener('scroll', look, { passive: true })
  sizes = new ResizeObserver(look)
  sizes.observe(now)
})
watch(() => count, look, { flush: 'post' })
onBeforeUnmount(() => {
  row?.removeEventListener('scroll', look)
  sizes?.disconnect()
})
</script>

<template>
  <button v-show="hasBefore" type="button" class="before" aria-label="قبلی‌ها" @click="go(-1)"><UiIcon name="back" :size="16" /></button>
  <button v-show="hasAfter" type="button" class="after" aria-label="بعدی‌ها" @click="go(1)"><UiIcon name="next" :size="16" /></button>
</template>

<style scoped>
/* --middle is the height of the pictures' middle; the button stands half outside the row where the window has room */
button { --reach: clamp(12px, 1.3vw, 18px); position: absolute; z-index: 2; top: var(--middle, 50%); translate: 0 -50%; width: max(32px, 38 * var(--f)); height: max(32px, 38 * var(--f)); display: grid; place-items: center; border: 1px solid var(--line); border-radius: var(--round-control); background: var(--white); color: var(--ink); }
button::after { content: ''; position: absolute; inset: -5px -2px; }
.before { right: calc(-1 * var(--reach)); }
.after { left: calc(-1 * var(--reach)); }
@media (hover: hover) { button:hover { background: var(--tint); } }
</style>
