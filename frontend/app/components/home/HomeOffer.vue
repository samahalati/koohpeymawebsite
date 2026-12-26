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
    <UiCarousel :items="products" label="تخفیف‌های این هفته">
      <template #default="{ item }"><ProductCard :product="item" /></template>
    </UiCarousel>
  </section>
</template>

<style scoped>
header { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; margin-bottom: 12px; }
h2 { font-size: var(--size-title); }
.link { margin-inline-start: auto; }
/* five offers fill the row */
ul { --item: max(118px, (100% - 4 * var(--item-gap)) / 5); }
</style>
