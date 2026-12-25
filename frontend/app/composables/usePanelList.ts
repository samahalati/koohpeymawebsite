import type { Page } from '~/types/shop'

type Filters = Record<string, string | number | undefined>

/** A list of the panel whose search, filters and page live in the address, so Back and a reload keep them. */
export function usePanelList<T>(name: string, filters: readonly string[], load: (query: Filters) => Promise<Page<T>>) {
  const route = useRoute()
  const text = (key: string) => String(route.query[key] ?? '') || undefined
  const query = computed<Filters>(() => ({
    ...Object.fromEntries(['search', ...filters].map(key => [key, text(key)])),
    page: Math.max(1, Number(text('page')) || 1), page_size: 20,
  }))
  const { data, status, error, refresh } = useAsyncData(`panel-${name}`, () => load(query.value), { watch: [query] })

  /** Any change but a page change goes back to the first page. */
  function change(changes: Filters) {
    const next = { ...route.query, page: undefined, ...changes }
    return navigateTo({ query: Object.fromEntries(Object.entries(next).flatMap(([key, value]) => (value ? [[key, String(value)]] : []))) }, { replace: 'search' in changes })
  }
  return { query, data, isBusy: computed(() => status.value === 'pending'), error, refresh, change }
}
