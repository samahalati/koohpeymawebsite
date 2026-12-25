import type { Category, ProductCard } from '~/types/shop'
import type { Story, StoryPlace } from '~/types/story'

const LONGEST = 8

export const categoryStory = ({ slug, name, image, stories }: Category): Story => ({
  slug, name, cover: image, to: `/shop?category=${slug}`,
  frames: stories.map(({ image: photo, caption }) => ({ photo, caption })),
})

/** A story made of products: its prices are always today's, because nobody wrote them down. */
export const productStory = (story: Omit<Story, 'frames'>, products: ProductCard[]): Story => ({
  ...story,
  frames: products.filter(({ images }) => images.length).slice(0, LONGEST)
    .map(product => ({ photo: product.images[0]!.url, caption: `${product.kind} ${product.name}`, product })),
})

/** Watching goes on from the first photo not seen yet, or starts over when all of them were. */
export const startOf = (story: Story, isSeen: (photo: string) => boolean) =>
  Math.max(0, story.frames.findIndex(({ photo }) => !isSeen(photo)))

/** One tap forward or back. Null means the last photo of the last story is over. */
export function step(stories: Story[], place: StoryPlace, by: 1 | -1, isSeen: (photo: string) => boolean): StoryPlace | null {
  const frame = place.frame + by
  if (stories[place.story]?.frames[frame]) return { ...place, frame }
  const story = place.story + by, neighbour = stories[story]
  if (neighbour) return { story, frame: startOf(neighbour, isSeen) }
  return by > 0 ? null : { ...place }
}
