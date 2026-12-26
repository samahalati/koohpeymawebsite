import { STOPS } from '~/three/journey'
import type { Product, ProductQuery } from '~/types/shop'

/** Compared with each other on the home page. One that the shop no longer sells is left out. */
const PACKS = ['pack', 'haul', 'day']

/** Every shelf of the home page, asked for at once and rendered on the server. */
const SHELVES = {
  /** What the top of the page and the stops of the walk point at. */
  gear: { slugs: [...new Set([...PLACES.map(({ product }) => product), ...STOPS.map(({ product }) => product)])].join(','), page_size: 12 },
  popular: { ordering: '-popular', page_size: 10 },
  weekly: { weekly_offer: true, page_size: 8 },
  sale: { on_sale: true, page_size: 8 },
  models: { has_3d: true, ordering: '-popular', page_size: 8 },
  shoe: { slugs: 'shoe', page_size: 1 },
} satisfies Record<string, ProductQuery>

export function useHomeData() {
  const { $shop } = useNuxtApp()
  return useAsyncData('home', async () => {
    const names = Object.keys(SHELVES) as (keyof typeof SHELVES)[]
    const [articles, packs, ...pages] = await Promise.all([$shop.articles(), Promise.all(PACKS.map(slug => $shop.product(slug).catch(() => null))), ...names.map(name => $shop.products(SHELVES[name]))])
    const shelves = Object.fromEntries(names.map((name, i) => [name, pages[i]!.results]))
    return { articles, packs: packs.filter((pack): pack is Product => !!pack), shelves: shelves as Record<keyof typeof SHELVES, (typeof pages)[number]['results']> }
  })
}
