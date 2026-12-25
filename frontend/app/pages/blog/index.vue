<script setup lang="ts">
const { $shop } = useNuxtApp()
const { data: articles, error } = await useAsyncData('articles', () => $shop.articles(), { default: () => [] })
</script>

<template>
  <div class="page">
    <PageTitle title="وبلاگ" text="چند نکته برای پیش از رفتن." />
    <p v-if="error" role="alert">نوشته‌ها بارگذاری نشد. صفحه را تازه کن.</p>
    <ArticleGrid v-else :articles="articles" />
  </div>
</template>
