/** Warns before leaving a form with changes. `mark` takes the present state as saved. */
export function useUnsaved(state: () => unknown) {
  const { ask } = useConfirm()
  const saved = ref('')
  const snapshot = computed(() => JSON.stringify(state(), (_, value) => (value instanceof File ? `${value.name}${value.size}${value.lastModified}` : value)))
  const isChanged = computed(() => saved.value !== snapshot.value)
  const mark = () => { saved.value = snapshot.value }
  mark()

  const onUnload = (event: BeforeUnloadEvent) => { if (isChanged.value) event.preventDefault() }
  onMounted(() => addEventListener('beforeunload', onUnload))
  onBeforeUnmount(() => removeEventListener('beforeunload', onUnload))
  onBeforeRouteLeave(() => !isChanged.value || ask({ title: 'تغییرها ذخیره نشده', text: 'اگر بیرون بروی، تغییرهای این صفحه از بین می‌رود.', action: 'بیرون رفتن بدون ذخیره' }))
  return { isChanged, mark }
}
