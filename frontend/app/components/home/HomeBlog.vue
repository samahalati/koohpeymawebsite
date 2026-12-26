<script setup lang="ts">
import type { Article } from '~/types/shop'

defineProps<{ articles: Article[] }>()
</script>

<template>
  <section class="page section">
    <SectionHeading title="از وبلاگ" more="/blog" />
    <ArticleGrid :articles="articles.slice(0, 4)" />
  </section>
</template>
