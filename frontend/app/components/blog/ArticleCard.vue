<script setup lang="ts">
import type { Article } from '~/types/shop'

defineProps<{ article: Article }>()
</script>

<template>
  <NuxtLink :to="`/blog/${article.slug}`">
    <img :src="assetUrl(article.cover)" alt="" loading="lazy">
    <h3>{{ article.title }}</h3>
    <time :datetime="article.published_at">{{ formatDate(article.published_at) }}</time>
  </NuxtLink>
</template>

<style scoped>
a { display: grid; align-content: start; }
img { width: 100%; height: max(110px, 230 * var(--u)); margin-bottom: calc(14 * var(--f)); object-fit: cover; border-radius: var(--round-l); }
h3 { font: 700 var(--size-l)/1.75 var(--text); }
@media (hover: hover) { a:hover h3 { color: var(--brand); } }
time { margin-top: 4px; font-size: var(--size-s); color: var(--muted); }
</style>
