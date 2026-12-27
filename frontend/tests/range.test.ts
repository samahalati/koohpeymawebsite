import { describe, expect, it } from 'vitest'
import { matches } from '~/services/demo-query'
import type { Product } from '~/types/shop'
import { inMillions, moveEnd, roundEnds } from '~/utils/range'

describe('the price filter', () => {
  it('has round ends around the real prices, and never none at all', () => {
    expect(roundEnds(1_450_000, 22_010_000, 100_000)).toEqual({ min: 1_400_000, max: 22_100_000 })
    expect(roundEnds(2_000_000, 2_000_000, 100_000)).toEqual({ min: 2_000_000, max: 2_100_000 })
  })
  it('keeps its handles from meeting or crossing', () => {
    expect(moveEnd('from', 9, { from: 1, to: 5 }, 1)).toEqual({ from: 4, to: 5 })
    expect(moveEnd('to', 0, { from: 1, to: 5 }, 1)).toEqual({ from: 1, to: 2 })
  })
  it('says an amount shortly', () => expect(inMillions(2_500_000)).toBe('۲٫۵'))
  it('takes both ends in the preview, too', () => {
    const product = { name: '', kind: '', description: '', category: { name: '', slug: '' }, final_price: 500 } as unknown as Product
    expect([{ min_price: 500 }, { max_price: 500 }, { min_price: 501 }, { max_price: 499 }].map(query => matches(product, query))).toEqual([true, true, false, false])
  })
})
