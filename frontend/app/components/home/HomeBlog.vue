<script setup lang="ts">
import type { Article } from '~/types/shop'

defineProps<{ articles: Article[] }>()
</script>

<template>
  <section class="page section">
    <SectionHeading title="از وبلاگ" more="/blog" />
    <UiCarousel v-arrive :items="articles.slice(0, 4)" size="wide" :most="4" label="نوشته‌های تازه"><template #default="{ item }"><ArticleCard :article="item" /></template></UiCarousel>
  </section>
</template>
