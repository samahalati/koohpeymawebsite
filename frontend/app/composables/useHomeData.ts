import type { ProductQuery } from '~/types/shop'

/** Every shelf of the home page, asked for at once and rendered on the server. */
const SHELVES = {
  newest: { ordering: '-newest', page_size: 8 },
  popular: { ordering: '-popular', page_size: 10 },
  weekly: { weekly_offer: true, page_size: 8 },
  sale: { on_sale: true, page_size: 10 },
  models: { has_3d: true, ordering: '-popular', page_size: 8 },
  winter: { slugs: 'boot,shell,tent,helmet,rope,carabiner,pack', page_size: 8 },
} satisfies Record<string, ProductQuery>

export function useHomeData() {
  const { $shop } = useNuxtApp()
  return useAsyncData('home', async () => {
    const names = Object.keys(SHELVES) as (keyof typeof SHELVES)[]
    const [articles, ...pages] = await Promise.all([$shop.articles(), ...names.map(name => $shop.products(SHELVES[name]))])
    const shelves = Object.fromEntries(names.map((name, i) => [name, pages[i]!.results]))
    return { articles, shelves: shelves as Record<keyof typeof SHELVES, (typeof pages)[number]['results']> }
  })
}
