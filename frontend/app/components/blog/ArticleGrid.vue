<script setup lang="ts">
import type { Article } from '~/types/shop'

defineProps<{ articles: Article[] }>()
</script>

<template>
  <ul>
    <li v-for="article in articles" :key="article.slug">
      <NuxtLink :to="`/blog/${article.slug}`">
        <img :src="assetUrl(article.cover)" alt="" loading="lazy">
        <h3>{{ article.title }}</h3>
        <time :datetime="article.published_at">{{ formatDate(article.published_at) }}</time>
      </NuxtLink>
    </li>
  </ul>
</template>

<style scoped>
ul { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; }
a { display: grid; }
img { width: 100%; height: 230px; margin-bottom: 14px; object-fit: cover; border-radius: var(--round-l); }
h3 { font: 700 var(--size-l)/1.75 var(--text); }
@media (hover: hover) { a:hover h3 { color: var(--brand); } }
time { margin-top: 4px; font-size: var(--size-s); color: var(--muted); }
@media (max-width: 1000px) { ul { grid-template-columns: 1fr 1fr; } }
@media (max-width: 560px) { ul { grid-template-columns: 1fr; } }
</style>
