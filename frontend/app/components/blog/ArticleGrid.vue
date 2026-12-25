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
        <div><span>ادامه مطلب</span><time :datetime="article.published_at">{{ formatDate(article.published_at) }}</time></div>
      </NuxtLink>
    </li>
  </ul>
</template>

<style scoped>
ul { display: grid; grid-template-columns: repeat(4, 1fr); gap: 22px; }
a { position: relative; display: flex; flex-direction: column; justify-content: end; height: 320px; border-radius: var(--round-l); overflow: hidden; color: #fff; isolation: isolate; }
img { position: absolute; inset: 0; z-index: -2; width: 100%; height: 100%; object-fit: cover; transition: transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1); }
a:hover img { transform: scale(1.06); }
a::before { content: ''; position: absolute; inset: 25% 0 0; z-index: -1; background: linear-gradient(transparent, rgb(from var(--ink) r g b / 0.95) 70%); }
h3 { font: 700 17px/1.8 var(--text); padding: 0 22px 14px; }
div { display: flex; align-items: center; justify-content: space-between; padding-bottom: 22px; padding-inline-end: 22px; }
span { padding: 9px 22px; border-radius: 14px 0 0 14px; background: var(--accent); color: var(--ink); font-weight: 600; font-size: 14px; }
time { font-size: 13px; color: rgb(255 255 255 / 0.85); }
@media (max-width: 1000px) { ul { grid-template-columns: 1fr 1fr; } }
@media (max-width: 560px) { ul { grid-template-columns: 1fr; } a { height: 270px; } }
</style>
