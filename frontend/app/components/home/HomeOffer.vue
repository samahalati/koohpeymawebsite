<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

const { products } = defineProps<{ products: ProductCard[] }>()
const endsAt = computed(() => products[0]?.offer_ends_at)
</script>

<template>
  <section v-if="endsAt" class="page section">
    <header>
      <h2>تخفیف‌های این هفته</h2>
      <UiCountdown :until="endsAt" />
      <NuxtLink class="link" to="/shop?weekly_offer=true">همه</NuxtLink>
    </header>
    <UiCarousel v-arrive :items="products" :most="5" label="تخفیف‌های این هفته">
      <template #default="{ item }"><ProductCard :product="item" /></template>
    </UiCarousel>
  </section>
</template>

<style scoped>
header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 8px; margin-bottom: 12px; }
h2 { font-size: var(--size-title); }
.link { margin-inline-start: auto; }
</style>
