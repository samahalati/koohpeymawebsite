<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import type { ProductCard } from '~/types/shop'

const props = defineProps<{ models: ProductCard[], sale: ProductCard[] }>()
const { data: categories } = useCategories()
const seen = useSeenStore()
const rail = useTemplateRef<{ atStart: boolean, atEnd: boolean, next: () => void, previous: () => void }>('rail')
const viewer = useTemplateRef<{ open: (slug: string, circle: HTMLElement) => void }>('viewer')

// nothing before the categories arrive, or the browser would keep the last two in place and start at the end
const stories = computed(() => categories.value.length
  ? [
      ...categories.value.map(categoryStory),
      productStory({ slug: 'models', name: 'سه‌بعدی‌ها', cover: props.models[0]?.images[0]?.url ?? '/scenes/pack.webp', to: '/shop?has_3d=true' }, props.models),
      productStory({ slug: 'sale', name: 'تخفیف‌دارها', cover: '/scenes/summit.webp', to: '/shop?on_sale=true' }, props.sale),
    ].filter(({ frames }) => frames.length)
  : [])
const circles = computed(() => stories.value.map(story => ({ ...story, isSeen: story.frames.every(({ photo }) => seen.has(photo)) })))
</script>

<template>
  <nav class="page rail" aria-label="استوری دسته‌ها">
    <button type="button" class="turn" aria-label="استوری‌های قبلی" :disabled="rail?.atStart" @click="rail?.previous()"><ChevronRight :size="20" /></button>
    <UiCarousel ref="rail" :items="circles" label="استوری دسته‌ها">
      <template #default="{ item }">
        <button type="button" class="circle" :class="[item.slug, { seen: item.isSeen }]" :aria-label="`استوری ${item.name}${item.isSeen ? '، دیده‌شده' : ''}`" @click="viewer?.open(item.slug, $event.currentTarget as HTMLElement)">
          <span><img :src="assetUrl(item.cover)" alt=""></span>{{ item.name }}
        </button>
      </template>
    </UiCarousel>
    <button type="button" class="turn" aria-label="استوری‌های بعدی" :disabled="rail?.atEnd" @click="rail?.next()"><ChevronLeft :size="20" /></button>
    <StoryViewer ref="viewer" :stories="stories" />
  </nav>
</template>

<style scoped>
.rail { display: grid; grid-template-columns: 36px minmax(0, 1fr) 36px; gap: 10px; align-items: center; margin-top: 10px; }
.rail > ul { --item: minmax(88px, 1fr); --item-gap: 8px; }
.turn { height: 56px; margin-bottom: 26px; border-radius: 14px; display: grid; place-items: center; background: var(--surface); }
.turn:hover:enabled { background: var(--accent); }
.circle { display: grid; justify-items: center; align-content: start; gap: 8px; font-size: 14px; white-space: nowrap; border-radius: 14px; }
.circle span { width: 80px; height: 80px; padding: 6px; border-radius: 50%; background: radial-gradient(closest-side, var(--paper) calc(100% - 3px), transparent calc(100% - 2.5px)), linear-gradient(45deg, var(--accent), var(--accent-deep) 35%, var(--brand) 90%); transition: transform 0.25s; }
.seen span { background: radial-gradient(closest-side, var(--paper) calc(100% - 1.5px), transparent calc(100% - 1px)), color-mix(in srgb, var(--muted), var(--paper) 55%); }
.circle img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; background: var(--tint); }
.circle:hover span { transform: scale(1.05); }
.circle:active span { transform: scale(0.94); }
.models img { object-fit: contain; padding: 6px; }
.sale img { filter: grayscale(1); }
@media (max-width: 640px) { .rail { grid-template-columns: minmax(0, 1fr); width: 100%; } .turn { display: none; } .rail > ul { padding-inline: 16px; scroll-padding-inline: 16px; } }
</style>
