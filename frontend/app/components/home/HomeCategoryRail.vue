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
.circle { display: grid; justify-items: center; align-content: start; gap: 8px; font-size: var(--size-s); white-space: nowrap; border-radius: var(--round-l); }
.circle span { width: 82px; height: 82px; padding: 4px; border: 3px solid var(--accent); border-radius: 50%; }
.seen span { border-color: var(--line); }
.circle img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; background: var(--tint); }
.circle:hover { color: var(--brand); }
.circle:active span { transform: scale(0.94); }
.models img { object-fit: contain; padding: 6px; }
@media (max-width: 640px) { .rail { width: 100%; } .rail > ul { padding-inline: 16px; scroll-padding-inline: 16px; } }
</style>
