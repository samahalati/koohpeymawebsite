import type { Ref, ShallowRef } from 'vue'

/** Close something that is open on Escape, on a press outside it, and when the page changes. */
export function useDismiss(isOpen: Ref<boolean>, host: Readonly<ShallowRef<HTMLElement | null>>) {
  const close = () => { isOpen.value = false }
  const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close() }
  const onPress = (event: PointerEvent) => { if (!host.value?.contains(event.target as Node)) close() }

  watch(useRoute(), close)
  onMounted(() => {
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPress)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('keydown', onKey)
    document.removeEventListener('pointerdown', onPress)
  })
}
