import type { ShallowRef } from 'vue'

/** How far a tall section has been scrolled through: 0 when its top meets the screen's, 1 when it ends. */
export function useScrollProgress(target: Readonly<ShallowRef<HTMLElement | null>>) {
  const progress = ref(0)
  let frame = 0
  const measure = () => {
    frame = 0
    if (!target.value) return
    const { top, height } = target.value.getBoundingClientRect()
    progress.value = Math.min(1, Math.max(0, -top / (height - innerHeight)))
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
