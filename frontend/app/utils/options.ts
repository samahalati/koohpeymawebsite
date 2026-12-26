import type { Choice, ProductCard, ProductOption } from '~/types/shop'

export const optionsOf = (product: Pick<ProductCard, 'options'>, kind: ProductOption['kind']) => product.options.filter(option => option.kind === kind)

/** «رنگ آبی، سایز ۴۲», or nothing for a product without a choice. */
export const describeChoice = ({ color, size }: Choice) => [color && `رنگ ${color}`, size && `سایز ${size}`].filter(Boolean).join('، ')

/** One of each kind the product comes in, and only what it has in stock. */
export function isOffered(product: Pick<ProductCard, 'options'>, choice: Choice) {
  return (['color', 'size'] as const).every((kind) => {
    const options = optionsOf(product, kind)
    return options.length ? options.some(({ label, in_stock }) => in_stock && label === choice[kind]) : !choice[kind]
  })
}

/** What a card's button says when something has to be chosen first; empty when it can be bought right away. */
export function choiceLabel(product: Pick<ProductCard, 'options'>) {
  const kinds = [optionsOf(product, 'color').length && 'رنگ', optionsOf(product, 'size').length && 'سایز'].filter(Boolean)
  return kinds.length ? `انتخاب ${kinds.join(' و ')}` : ''
}
