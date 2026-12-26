<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp()
const { data: articles } = await usePageData('panel-articles', () => $panel.articles())
const isWaiting = (iso: string) => Date.parse(iso) > Date.now()
</script>

<template>
  <div>
    <PanelHeading title="وبلاگ"><UiButton to="/panel/articles/new"><UiIcon name="plus" :size="18" />نوشتهٔ تازه</UiButton></PanelHeading>
    <ul v-if="articles.length">
      <li v-for="article in articles" :key="article.id">
        <NuxtLink :to="`/panel/articles/${article.id}`">
          <img :src="assetUrl(article.cover)" alt="" loading="lazy">
          <span><b>{{ article.title }}</b><small>{{ article.excerpt }}</small></span>
          <time :datetime="article.published_at">{{ isWaiting(article.published_at) ? `منتشر می‌شود: ${formatMoment(article.published_at)}` : formatDate(article.published_at) }}</time>
        </NuxtLink>
      </li>
    </ul>
    <UiNotice v-else icon="book" title="هنوز نوشته‌ای نداری"><UiButton to="/panel/articles/new">نوشتن اولین مطلب</UiButton></UiNotice>
  </div>
</template>

<style scoped>
ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(290px, 100%), 1fr)); gap: 14px; }
li a { display: flex; flex-direction: column; height: 100%; border-radius: var(--round-l); overflow: hidden; background: var(--surface); }
@media (hover: hover) { li a:hover { background: var(--tint); } }
img { width: 100%; height: 170px; object-fit: cover; }
span { flex: 1; padding: 14px 18px 4px; }
b { display: block; font-size: var(--size-l); line-height: 1.7; }
small { display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-top: 4px; font-size: var(--size-s); color: var(--muted); }
time { padding: 4px 18px 16px; font-size: var(--size-s); color: var(--muted); }
</style>
