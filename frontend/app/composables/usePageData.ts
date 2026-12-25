import { ShopError } from '~/services/gateway'

/** What a page cannot exist without. If the shop refuses it, the error page takes over with the shop's status. */
export async function usePageData<T>(key: string, load: () => Promise<T>) {
  const { data, error, refresh } = await useAsyncData(key, () => load().catch((cause: unknown) => {
    // Nuxt hides unknown errors as a plain 500, so the status is passed on in an error of its own
    throw createError({ status: (cause instanceof ShopError && cause.status) || 500 })
  }))
  if (error.value) throw createError({ status: error.value.status, fatal: true })
  return { data: data as Ref<T>, refresh }
}
