<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

const { products } = defineProps<{ products: ProductCard[] }>()
const endsAt = computed(() => products[0]?.offer_ends_at)
</script>

<template>
  <section v-if="endsAt" class="section offer">
    <div class="page">
      <header>
        <h2>تخفیف‌های این هفته</h2>
        <UiCountdown :until="endsAt" />
        <NuxtLink class="link" to="/shop?weekly_offer=true">همه</NuxtLink>
      </header>
      <UiCarousel :items="products" label="تخفیف‌های این هفته">
        <template #default="{ item }"><ProductCard :product="item" /></template>
      </UiCarousel>
    </div>
  </section>
</template>

<style scoped>
.offer { padding-block: calc(44 * var(--f)) calc(30 * var(--f)); background: var(--accent); }
header { display: flex; flex-wrap: wrap; align-items: center; gap: 14px max(12px, 26 * var(--u)); margin-bottom: calc(24 * var(--f)); }
h2 { font-size: var(--size-title); }
.link { --link: currentColor; margin-inline: auto -12px; }
ul { --card-pad: calc(12 * var(--f)) calc(12 * var(--f)) calc(16 * var(--f)); --item: max(140px, (100% - 3 * var(--item-gap)) / 4); }
</style>
