<script setup lang="ts">
import { BookOpen } from '@lucide/vue'
import type { Article } from '~/types/shop'

defineProps<{ articles: Article[] }>()
</script>

<template>
  <section class="page section">
    <SectionHeading title="از وبلاگ" subtitle="پیش از رفتن بخوان" :icon="BookOpen" more="/blog" />
    <ArticleGrid :articles="articles.slice(0, 4)" />
  </section>
</template>
