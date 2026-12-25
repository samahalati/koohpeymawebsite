import { ShopError } from '~/services/gateway'

/** Run a form's request: one at a time, with its refusal kept as a message and as notes on the fields. */
export function useSubmit<A extends unknown[]>(action: (...input: A) => Promise<unknown>) {
  const isBusy = ref(false), message = ref(''), fields = ref<Record<string, string>>({})
  /** The message, unless it is already written next to a field. */
  const refusal = computed(() => (Object.keys(fields.value).length ? '' : message.value))

  async function submit(...input: A) {
    if (isBusy.value) return false
    isBusy.value = true
    message.value = ''
    fields.value = {}
    try {
      await action(...input)
      return true
    }
    catch (error) {
      if (!(error instanceof ShopError)) throw error
      message.value = error.message
      fields.value = error.fields
      await nextTick()
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return false
    }
    finally {
      isBusy.value = false
    }
  }
  return { isBusy, message, refusal, fields, submit }
}
