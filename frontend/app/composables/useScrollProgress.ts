import type { ShallowRef } from 'vue'

type Target = Readonly<ShallowRef<HTMLElement | null>>

/**
 * How far a tall section has been scrolled through while its `view` sticks to the screen: 0 when it starts to stick,
 * 1 when it lets go. `plugins/place.client.ts` keeps the visitor at the same point of it when the window is resized.
 */
export function useScrollProgress(target: Target, view: Target) {
  const progress = ref(0)
  let frame = 0

  function measure() {
    frame = 0
    if (!target.value || !view.value) return
    const { top, height } = target.value.getBoundingClientRect(), way = height - view.value.offsetHeight
    // a section no taller than its view has no way to go
    progress.value = way > 0 ? Math.min(1, Math.max(0, -top / way)) : 0
  }
  const schedule = () => { frame ||= requestAnimationFrame(measure) }

  onMounted(() => {
    measure()
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
  })
  onBeforeUnmount(() => {
    cancelAnimationFrame(frame)
    removeEventListener('scroll', schedule)
    removeEventListener('resize', schedule)
  })
  return progress
}
