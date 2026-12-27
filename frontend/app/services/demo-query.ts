import type { Product, ProductQuery } from '~/types/shop'
import { normalize } from '~/utils/persian'

/** The same questions the API answers in SQL, asked of a list in memory. */
export function matches(product: Product, query: ProductQuery) {
  const text = normalize([product.name, product.kind, product.description, product.category.name].join(' '))
  return (!query.category || product.category.slug === query.category)
    && (!query.on_sale || product.discount_percent > 0)
    && (!query.weekly_offer || !!product.offer_ends_at)
    && (!query.has_3d || product.has_3d)
    && (!query.min_price || product.final_price >= query.min_price)
    && (!query.max_price || product.final_price <= query.max_price)
    && (!query.slugs || query.slugs.split(',').includes(product.slug))
    && normalize(query.search ?? '').split(' ').every(word => text.includes(word))
}

export function sorted(products: Product[], ordering: ProductQuery['ordering']) {
  const direction = { 'price': 1, '-price': -1 }[ordering as string]
  // no sales are counted here, so like the API without orders it falls back to the longest-listed products
  if (ordering === '-popular') return products.toReversed()
  return direction ? products.toSorted((a, b) => (a.final_price - b.final_price) * direction) : products
}
