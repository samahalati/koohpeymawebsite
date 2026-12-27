import { afterEach, describe, expect, it, vi } from 'vitest'
import { findPlace, wayBack } from '~/utils/place'

/** A part of a page as the code sees it: where it stands and what is in it. */
const part = (top: number, height: number, children: unknown[] = [], position = 'static') => {
  const box = { top, height, children, position, getBoundingClientRect: () => ({ top: box.top, height: box.height, bottom: box.top + box.height }) }
  return box
}
const asElement = (box: unknown) => box as Element

afterEach(() => vi.unstubAllGlobals())

describe('the place of a reader', () => {
  it('is the smallest part under the header, and stays there when the page above gets taller', () => {
    vi.stubGlobal('getComputedStyle', ({ position }: { position: string }) => ({ position }))
    const card = part(100, 200), shelf = part(60, 300, [part(60, 40), card]), root = part(-4000, 6000, [part(-4000, 4060), shelf])
    const place = findPlace(asElement(root))!
    expect(place.part).toBe(card)
    card.top += 900
    expect(wayBack(place)).toBe(900)
    card.height = 100
    expect(wayBack(place)).toBeCloseTo(895)
  })
  it('in the walk is the share of it that is behind, whatever its height', () => {
    vi.stubGlobal('getComputedStyle', ({ position }: { position: string }) => ({ position }))
    const track = part(-2000, 6200, [part(0, 1000, [], 'sticky')]), place = findPlace(asElement(part(-2500, 9000, [track])))!
    expect(place.part).toBe(track)
    track.height = 3100
    track.top = -2000
    expect(wayBack(place)).toBeCloseTo(-1000)
  })
  it('is unknown where the page is not under the header', () => {
    expect(findPlace(asElement(part(200, 500)))).toBeUndefined()
  })
})
