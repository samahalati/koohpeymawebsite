<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

defineProps<{ title: string, products: ProductCard[], more: string }>()
</script>

<template>
  <section class="page section">
    <SectionHeading :title="title" :more="more" />
    <UiCarousel v-arrive :items="products" :label="title">
      <template #default="{ item }"><ProductCard :product="item" /></template>
    </UiCarousel>
  </section>
</template>

<style scoped>
.section { scroll-margin-top: 110px; }
</style>
