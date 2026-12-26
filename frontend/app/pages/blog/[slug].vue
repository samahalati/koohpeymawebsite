<script setup lang="ts">
const { $shop } = useNuxtApp()
const slug = String(useRoute().params.slug)
const { data: article } = await usePageData(`article-${slug}`, () => $shop.article(slug))

/** The body is plain text: blank lines part paragraphs and "## " starts a heading. */
const blocks = computed(() => article.value.body.split(/\n\s*\n/).map(text => (text.startsWith('## ') ? { tag: 'h2', text: text.slice(3) } : { tag: 'p', text })))
</script>

<template>
  <article class="page">
    <PageTitle :title="article.title" :text="article.excerpt"><time :datetime="article.published_at">{{ formatDate(article.published_at) }}</time></PageTitle>
    <img :src="assetUrl(article.cover)" alt="">
    <div class="body"><component :is="tag" v-for="({ tag, text }, i) in blocks" :key="i">{{ text }}</component></div>
    <UiButton to="/blog" tone="outline">همهٔ نوشته‌ها</UiButton>
  </article>
</template>

<style scoped>
article { max-width: 860px; }
time { display: block; margin-top: 10px; font-size: var(--size-s); color: var(--muted); }
img { width: 100%; height: clamp(230px, 44vw, 440px); object-fit: cover; border-radius: var(--round-l); }
.body { max-width: 66ch; margin-block: 34px; font-size: var(--size-l); line-height: 2.05; }
.body h2 { margin: 34px 0 8px; font-size: var(--size-xl); }
.body p + p { margin-top: 16px; }
</style>
