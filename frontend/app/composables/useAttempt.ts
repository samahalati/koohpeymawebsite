import { ShopError } from '~/services/gateway'

/** For buttons without a form: do it, say so, and turn a refusal into a message. */
export function useAttempt() {
  const toast = useToastStore(), isBusy = ref(false)

  async function attempt(action: () => Promise<unknown>, done: string) {
    if (isBusy.value) return false
    isBusy.value = true
    try {
      await action()
      toast.show(done)
      return true
    }
    catch (error) {
      if (!(error instanceof ShopError)) throw error
      toast.show(error.message)
      return false
    }
    finally { isBusy.value = false }
  }
  return { isBusy, attempt }
}
