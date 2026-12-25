import { describe, expect, it } from 'vitest'
import { clearPaper, contentOf, isTransparent, paperOf, placeOnSquare, union } from '~/utils/pixels'

/** A sheet of one colour with a dark box on it. */
function photo(width: number, height: number, paper: number[], box: { x: number, y: number, width: number, height: number }) {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const isInside = x >= box.x && x < box.x + box.width && y >= box.y && y < box.y + box.height
    data.set([...(isInside ? [40, 60, 70] : paper), 255], (y * width + x) * 4)
  }
  return { data, width, height }
}

describe('a product photo', () => {
  it('loses its white background and keeps the product', () => {
    const picture = photo(100, 80, [250, 250, 250], { x: 30, y: 20, width: 40, height: 30 })
    clearPaper(picture, paperOf(picture)!)
    expect(isTransparent(picture)).toBe(true)
    const content = contentOf(picture)!
    expect(Math.abs(content.x - 30)).toBeLessThanOrEqual(2)
    expect(Math.abs(content.width - 40)).toBeLessThanOrEqual(4)
  })
  it('keeps a background that is not plain and light', () => {
    expect(paperOf(photo(100, 80, [70, 110, 60], { x: 30, y: 20, width: 40, height: 30 }))).toBeNull()
  })
  it('is centred on the square whatever its shape', () => {
    for (const box of [{ x: 0, y: 0, width: 300, height: 90 }, { x: 5, y: 9, width: 60, height: 400 }]) {
      const placed = placeOnSquare(box, 1000)
      expect(placed.x + placed.width / 2).toBeCloseTo(500, 0)
      expect(placed.x).toBeGreaterThan(0)
      expect(placed.y).toBeGreaterThanOrEqual(0)
      expect(placed.width / placed.height).toBeCloseTo(box.width / box.height, 1)
    }
  })
  it('shares one frame with the others of its turn', () => {
    expect(union([{ x: 10, y: 10, width: 20, height: 20 }, { x: 5, y: 20, width: 10, height: 30 }])).toEqual({ x: 5, y: 10, width: 25, height: 40 })
  })
})
