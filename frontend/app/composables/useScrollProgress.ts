import type { ShallowRef } from 'vue'

type Target = Readonly<ShallowRef<HTMLElement | null>>

/**
 * How far a tall section has been scrolled through while its `view` sticks to the screen: 0 when it starts to stick,
 * 1 when it lets go. A window that changes its size keeps the visitor at the same point of it.
 */
export function useScrollProgress(target: Target, view: Target) {
  const progress = ref(0)
  let frame = 0, size = ''

  function measure() {
    frame = 0
    if (!target.value || !view.value) return
    const { top, width, height } = target.value.getBoundingClientRect()
    const way = height - view.value.offsetHeight, now = `${width} ${height}`
    const isResized = size !== '' && size !== now
    size = now
    if (isResized && progress.value > 0 && progress.value < 1)
      return scrollTo({ top: scrollY + top + way * progress.value, behavior: 'instant' })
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
