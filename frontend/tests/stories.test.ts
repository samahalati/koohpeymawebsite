import { describe, expect, it } from 'vitest'
import { startOf, step } from '~/utils/stories'
import type { Story } from '~/types/story'

const story = (slug: string, count: number): Story => ({
  slug, name: slug, cover: '', to: '/',
  frames: Array.from({ length: count }, (_, i) => ({ photo: `${slug}${i}`, caption: '' })),
})
const stories = [story('a', 2), story('b', 3)]
const nothing = () => false, everything = () => true

describe('stories', () => {
  it('starts at the first photo not seen, and over when all were', () => {
    expect(startOf(stories[1]!, photo => photo === 'b0')).toBe(1)
    expect(startOf(stories[1]!, everything)).toBe(0)
  })
  it('goes through the photos, then to the next story, then ends', () => {
    expect(step(stories, { story: 0, frame: 0 }, 1, nothing)).toEqual({ story: 0, frame: 1 })
    expect(step(stories, { story: 0, frame: 1 }, 1, nothing)).toEqual({ story: 1, frame: 0 })
    expect(step(stories, { story: 1, frame: 2 }, 1, nothing)).toBeNull()
  })
  it('goes back, and stays at the very first photo', () => {
    expect(step(stories, { story: 1, frame: 0 }, -1, nothing)).toEqual({ story: 0, frame: 0 })
    expect(step(stories, { story: 0, frame: 0 }, -1, nothing)).toEqual({ story: 0, frame: 0 })
  })
})
