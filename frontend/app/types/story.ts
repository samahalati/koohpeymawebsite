import type { ProductCard } from './shop'

export interface StoryFrame { photo: string, caption: string, product?: ProductCard }
export interface Story { slug: string, name: string, cover: string, to: string, frames: StoryFrame[] }
export interface StoryPlace { story: number, frame: number }
