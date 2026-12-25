const HOLD = 220, SLOP = 10

interface Reactions {
  tap: (side: 'left' | 'right') => void
  /** -1 for a swipe to the left, 1 for a swipe to the right */
  swipe: (direction: 1 | -1) => void
  dismiss: () => void
}

/** Tap, press and hold, swipe sideways, pull down: the four things a finger does to a story. */
export function useStoryGestures(reactions: Reactions) {
  const isPressed = ref(false), isHeld = ref(false)
  /** How far the finger has pulled, as a share of the photo's width and in pixels. */
  const pull = reactive({ across: 0, down: 0 })
  let start: { x: number, y: number, at: number, box: DOMRect } | undefined
  let axis: 'across' | 'down' | undefined
  let hold: ReturnType<typeof setTimeout> | undefined

  function reset() {
    clearTimeout(hold)
    start = axis = undefined
    isPressed.value = isHeld.value = false
    Object.assign(pull, { across: 0, down: 0 })
  }
  function onDown(event: PointerEvent) {
    if (start || event.button || (event.target as Element).closest('a, button')) return
    const surface = event.currentTarget as HTMLElement
    surface.setPointerCapture(event.pointerId)
    start = { x: event.clientX, y: event.clientY, at: event.timeStamp, box: surface.getBoundingClientRect() }
    isPressed.value = true
    hold = setTimeout(() => { isHeld.value = true }, HOLD)
  }
  function onMove(event: PointerEvent) {
    if (!start || event.pointerType === 'mouse') return
    const x = event.clientX - start.x, y = event.clientY - start.y
    if (!axis && Math.hypot(x, y) > SLOP) {
      clearTimeout(hold)
      axis = Math.abs(x) > Math.abs(y) ? 'across' : 'down'
    }
    if (axis === 'across') pull.across = x / start.box.width
    if (axis === 'down') pull.down = Math.max(0, y)
  }
  function onUp(event: PointerEvent) {
    if (!start) return
    const { x, at, box } = start, took = event.timeStamp - at, pulled = { ...pull }, moved = axis
    const speed = Math.abs(pulled.across) * box.width / Math.max(took, 1)
    reset()
    if (moved === 'across' && (Math.abs(pulled.across) > 0.3 || speed > 0.4)) reactions.swipe(pulled.across > 0 ? 1 : -1)
    else if (moved === 'down' && pulled.down > 110) reactions.dismiss()
    else if (!moved && took < HOLD) reactions.tap(x - box.left < box.width / 2 ? 'left' : 'right')
  }
  onBeforeUnmount(reset)
  return { isPressed, isHeld, pull, listeners: { pointerdown: onDown, pointermove: onMove, pointerup: onUp, pointercancel: reset } }
}
