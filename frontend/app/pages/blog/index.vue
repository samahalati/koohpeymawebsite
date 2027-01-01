<script setup lang="ts">
const { $shop } = useNuxtApp()
const { data: articles, error } = await useAsyncData('articles', () => $shop.articles(), { default: () => [] })
</script>

<template>
  <div class="page">
    <PageTitle title="وبلاگ" text="دربارهٔ جای چادر، چیدن کوله و راه رفتن روی برف." />
    <p v-if="error" role="alert">نوشته‌ها بارگذاری نشد. صفحه را تازه کن.</p>
    <h2 class="visually-hidden">نوشته‌ها</h2>
    <ul v-if="!error" class="tiles"><li v-for="(article, i) in articles" :key="article.slug"><ArticleCard :article="article" :eager="i < 3" /></li></ul>
  </div>
</template>

<style scoped>
ul { --most: 4; --least: 150px; --between: max(10px, 18 * var(--u)); row-gap: calc(28 * var(--f)); }
</style>
