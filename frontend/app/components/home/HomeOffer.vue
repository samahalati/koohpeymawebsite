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
        <NuxtLink to="/shop?weekly_offer=true">همه</NuxtLink>
      </header>
      <UiCarousel :items="products" label="تخفیف‌های این هفته">
        <template #default="{ item }"><ProductCard :product="item" /></template>
      </UiCarousel>
    </div>
  </section>
</template>

<style scoped>
.offer { padding-block: 44px 30px; background: var(--accent); }
header { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 26px; margin-bottom: 24px; }
h2 { font-size: clamp(25px, 2.8vw, 40px); }
a { margin-inline-start: auto; min-height: 44px; display: inline-flex; align-items: center; font-weight: 700; text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 8px; }
ul { --card-pad: 12px 12px 16px; --item: max(236px, (100% - 60px) / 4); }
</style>
