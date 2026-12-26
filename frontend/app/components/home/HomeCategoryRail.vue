<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

const props = defineProps<{ models: ProductCard[], sale: ProductCard[] }>()
const { data: categories } = useCategories()
const seen = useSeenStore()
const viewer = useTemplateRef<{ open: (slug: string, circle: HTMLElement) => void }>('viewer')

// nothing before the categories arrive, or the browser would keep the last two in place and start at the end
const stories = computed(() => categories.value.length
  ? [
      ...categories.value.map(categoryStory),
      productStory({ slug: 'models', name: '۳۶۰ درجه', cover: props.models[0]?.images[0]?.url ?? '/scenes/pack.webp', to: '/shop?has_3d=true' }, props.models),
      productStory({ slug: 'sale', name: 'تخفیف‌دارها', cover: '/scenes/summit.webp', to: '/shop?on_sale=true' }, props.sale),
    ].filter(({ frames }) => frames.length)
  : [])
const circles = computed(() => stories.value.map(story => ({ ...story, isSeen: story.frames.every(({ photo }) => seen.has(photo)) })))
</script>

<template>
  <nav class="page rail" aria-label="استوری دسته‌ها">
    <UiCarousel :items="circles" label="استوری دسته‌ها">
      <template #default="{ item }">
        <button type="button" class="circle" :class="[item.slug, { seen: item.isSeen }]" :aria-label="`استوری ${item.name}${item.isSeen ? '، دیده‌شده' : ''}`" @click="viewer?.open(item.slug, $event.currentTarget as HTMLElement)">
          <span><img :src="assetUrl(item.cover)" alt=""></span>{{ item.name }}
        </button>
      </template>
    </UiCarousel>
    <StoryViewer ref="viewer" :stories="stories" />
  </nav>
</template>

<style scoped>
.rail { margin-top: 16px; }
.rail > ul { --item: minmax(88px, 1fr); --item-gap: 8px; scrollbar-width: none; padding-bottom: 4px; }
.circle { display: grid; justify-items: center; align-content: start; gap: 8px; font-size: var(--size-s); white-space: nowrap; }
/* a story not watched yet has a ring, as on Instagram; it goes away after the last photo. The photo keeps its size */
.circle span { position: relative; width: 84px; height: 84px; padding: 6px; border-radius: 50%; }
.circle span::before { content: ''; position: absolute; inset: 0; border: 3px solid var(--accent); border-radius: 50%; transition: opacity 0.5s 0.3s; }
.seen span::before { opacity: 0; }
/* a photo on a white ground stays a circle too */
.circle span::after { content: ''; position: absolute; inset: 6px; border-radius: 50%; background: rgb(from var(--ink) r g b / 0.07); }
.circle img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; background: var(--tint); }
/* for the keyboard: around the photo, not a box around photo and name */
.circle:focus-visible { outline: 0; }
.circle:focus-visible span { outline: var(--frame); outline-offset: 1px; }
@media (hover: hover) { .circle:hover { color: var(--brand); } }
.models img { object-fit: contain; padding: 6px; }
@media (max-width: 640px) { .rail { width: 100%; } .rail > ul { padding-inline: 16px; scroll-padding-inline: 16px; } }
</style>
