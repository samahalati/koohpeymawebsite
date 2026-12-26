<script setup lang="ts">
import { Plus } from '@lucide/vue'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp()
const { data: articles } = await usePageData('panel-articles', () => $panel.articles())
const isWaiting = (iso: string) => Date.parse(iso) > Date.now()
</script>

<template>
  <div>
    <PanelHeading title="وبلاگ"><UiButton to="/panel/articles/new" tone="brand"><Plus :size="18" />نوشتهٔ تازه</UiButton></PanelHeading>
    <ul v-if="articles.length">
      <li v-for="article in articles" :key="article.id">
        <NuxtLink :to="`/panel/articles/${article.id}`">
          <img :src="assetUrl(article.cover)" alt="" loading="lazy">
          <span><b>{{ article.title }}</b><small>{{ article.excerpt }}</small></span>
          <time :datetime="article.published_at">{{ isWaiting(article.published_at) ? `منتشر می‌شود: ${formatMoment(article.published_at)}` : formatDate(article.published_at) }}</time>
        </NuxtLink>
      </li>
    </ul>
    <PanelCard v-else><UiNotice title="هنوز نوشته‌ای نداری"><UiButton to="/panel/articles/new">نوشتن اولین مطلب</UiButton></UiNotice></PanelCard>
  </div>
</template>

<style scoped>
ul { border-top: 1px solid var(--ink); }
li { border-bottom: 1px solid var(--line); }
a { display: grid; grid-template-columns: 96px minmax(0, 1fr) auto; align-items: center; gap: 18px; padding-block: 10px; }
a:hover b { color: var(--brand); }
img { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; border-radius: var(--round-s); }
b { display: block; }
small { display: -webkit-box; -webkit-line-clamp: 1; line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; font-size: 14px; color: var(--muted); }
time { font-size: 14px; color: var(--muted); }
@media (max-width: 700px) { a { grid-template-columns: 96px minmax(0, 1fr); gap: 14px; } time { grid-column: 2; } }
</style>
