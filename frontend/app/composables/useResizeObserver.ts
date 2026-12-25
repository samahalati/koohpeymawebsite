import type { ShallowRef } from 'vue'

export function useResizeObserver(target: Readonly<ShallowRef<HTMLElement | null>>, onResize: (element: HTMLElement) => void) {
  let observer: ResizeObserver | undefined
  onMounted(() => {
    if (!target.value) return
    observer = new ResizeObserver(() => target.value && onResize(target.value))
    observer.observe(target.value)
  })
  onBeforeUnmount(() => observer?.disconnect())
}
