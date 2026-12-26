<script setup lang="ts">
import type { Article } from '~/types/shop'

defineProps<{ articles: Article[] }>()
</script>

<template>
  <section class="page section">
    <SectionHeading title="از وبلاگ" more="/blog" />
    <UiCarousel :items="articles.slice(0, 4)" label="نوشته‌های تازه"><template #default="{ item }"><ArticleCard :article="item" /></template></UiCarousel>
  </section>
</template>

<style scoped>
ul { --item: max(150px, (100% - 3 * var(--item-gap)) / 4); }
</style>
