import type { ShallowRef } from 'vue'
import type { Stage } from '~/three/Stage'

export type StageStatus = 'waiting' | 'loading' | 'ready' | 'failed'

/**
 * Run a 3D stage on a canvas only while it is near the screen, and free the graphics memory when it is
 * far away. Browsers allow just a handful of WebGL views at once.
 */
export function useStage<T extends Stage>(
  canvas: Readonly<ShallowRef<HTMLCanvasElement | null>>,
  create: (canvas: HTMLCanvasElement) => Promise<T>,
) {
  const status = ref<StageStatus>('waiting'), stage = shallowRef<T>(), key = ref(0)
  let watcher: IntersectionObserver | undefined

  async function start() {
    if (status.value !== 'waiting' || !canvas.value) return
    status.value = 'loading'
    const mine = key.value
    try {
      const created = await create(canvas.value)
      if (mine !== key.value) return created.dispose()
      stage.value = created
      status.value = 'ready'
    }
    catch (error) {
      console.warn('The 3D view is not available:', error)
      if (mine === key.value) status.value = 'failed'
    }
  }
  function stop() {
    if (status.value === 'failed') return
    stage.value?.dispose()
    stage.value = undefined
    status.value = 'waiting'
    // a canvas whose context was released cannot be used again, so the template renders a new one
    key.value++
  }

  onMounted(() => {
    const host = canvas.value?.parentElement
    if (!host) return
    watcher = new IntersectionObserver(([entry]) => (entry!.isIntersecting ? start() : stop()), { rootMargin: '60%' })
    watcher.observe(host)
  })
  onBeforeUnmount(() => {
    watcher?.disconnect()
    stop()
  })
  return { status, stage, key }
}
