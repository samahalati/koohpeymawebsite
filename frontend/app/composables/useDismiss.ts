import type { Ref, ShallowRef } from 'vue'

/** Close something that is open on Escape, on a press outside it, and when the address changes. What only changes the address's query itself can stay open (`staysOnQuery`). */
export function useDismiss(isOpen: Ref<boolean>, host: Readonly<ShallowRef<HTMLElement | null>>, staysOnQuery = false) {
  const close = () => { isOpen.value = false }
  const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close() }
  const onPress = (event: PointerEvent) => { if (!host.value?.contains(event.target as Node)) close() }

  const route = useRoute()
  watch(() => (staysOnQuery ? route.path : route.fullPath), close)
  onMounted(() => {
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPress)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('keydown', onKey)
    document.removeEventListener('pointerdown', onPress)
  })
}
