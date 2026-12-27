import type { ProductQuery } from '~/types/shop'

export const PAGE_SIZE = 18
const FLAGS = ['on_sale', 'weekly_offer', 'has_3d'] as const

/** The shop's filters live in the address, so a filtered list can be bookmarked, shared and gone back to. */
export function useShopQuery() {
  const route = useRoute()
  const text = (name: string) => String(route.query[name] ?? '') || undefined

  const query = computed<ProductQuery>(() => ({
    category: text('category'),
    search: text('search'),
    ordering: (text('ordering') ?? '-newest') as ProductQuery['ordering'],
    min_price: Number(text('min_price')) || undefined,
    max_price: Number(text('max_price')) || undefined,
    page: Math.max(1, Number(text('page')) || 1),
    page_size: PAGE_SIZE,
    ...Object.fromEntries(FLAGS.map(flag => [flag, text(flag) === 'true' || undefined])),
  }))

  /** Change some filters and keep the rest. Anything but a page change goes back to the first page. */
  function change(changes: ProductQuery) {
    const next = { ...route.query, page: undefined, ...changes }
    return navigateTo({ path: '/shop', query: Object.fromEntries(Object.entries(next).flatMap(([key, value]) => (value ? [[key, String(value)]] : []))) })
  }
  return { query, change }
}
