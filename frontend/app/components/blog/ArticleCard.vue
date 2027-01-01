<script setup lang="ts">
import type { Article } from '~/types/shop'

defineProps<{ article: Article, eager?: boolean }>()
</script>

<template>
  <NuxtLink :to="`/blog/${article.slug}`">
    <img :src="assetUrl(article.cover)" alt="" :loading="eager ? 'eager' : 'lazy'">
    <h3>{{ article.title }}</h3>
    <time :datetime="article.published_at">{{ formatDate(article.published_at) }}</time>
  </NuxtLink>
</template>

<style scoped>
a { display: grid; align-content: start; }
img { width: 100%; height: max(100px, 160 * var(--u)); margin-bottom: 8px; object-fit: cover; border-radius: var(--round-l); }
h3 { font: 600 var(--size-m)/1.7 var(--text); }
@media (hover: hover) { a:hover h3 { color: var(--brand); } }
time { margin-top: 2px; font-size: var(--size-s); color: var(--muted); }
</style>
