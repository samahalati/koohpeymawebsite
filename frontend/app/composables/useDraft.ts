/** A form that survives a reload in this tab. Never use it for passwords. */
export function useDraft<T extends Record<string, string | number>>(name: string, empty: T) {
  const form = ref({ ...empty }) as Ref<T>
  onMounted(() => { form.value = { ...form.value, ...storage.read<Partial<T>>(`draft.${name}`, {}) } })
  watch(form, value => storage.write(`draft.${name}`, value), { deep: true })
  const clear = () => { form.value = { ...empty } }
  return { form, clear }
}
