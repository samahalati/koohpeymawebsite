<script setup lang="ts">
const { $shop } = useNuxtApp()
const { data: articles, error } = await useAsyncData('articles', () => $shop.articles(), { default: () => [] })
</script>

<template>
  <div class="page">
    <PageTitle title="وبلاگ" text="دربارهٔ جای چادر، چیدن کوله و راه رفتن روی برف." />
    <p v-if="error" role="alert">نوشته‌ها بارگذاری نشد. صفحه را تازه کن.</p>
    <h2 class="visually-hidden">نوشته‌ها</h2>
    <ArticleGrid v-if="!error" :articles="articles" />
  </div>
</template>
