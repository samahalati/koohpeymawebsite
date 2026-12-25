<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'
import type { ProductCard } from '~/types/shop'

const { products } = defineProps<{ products: ProductCard[] }>()
const rail = useTemplateRef<{ atStart: boolean, atEnd: boolean, next: () => void, previous: () => void }>('rail')
const endsAt = computed(() => products[0]?.offer_ends_at)
</script>

<template>
  <section v-if="endsAt" class="page section offer">
    <UiNotched class="panel" :mouth="230" :depth="62">
      <template #backdrop><UiContours /></template>
      <template #title><h2>تخفیف‌های این هفته</h2><p>تا صفر شدن این ساعت</p></template>
      <div class="controls">
        <UiCountdown :until="endsAt" />
        <UiButton to="/shop?weekly_offer=true" tone="white" arrow>همهٔ تخفیف‌های هفته</UiButton>
      </div>
    </UiNotched>
    <div class="cards">
      <UiCarousel ref="rail" :items="products" label="پیشنهادهای این هفته">
        <template #default="{ item }"><ProductCard :product="item" variant="offer" /></template>
      </UiCarousel>
      <button type="button" class="tab first" aria-label="پیشنهاد قبلی" :disabled="rail?.atStart" @click="rail?.previous()"><ChevronRight :size="20" /></button>
      <button type="button" class="tab last" aria-label="پیشنهاد بعدی" :disabled="rail?.atEnd" @click="rail?.next()"><ChevronLeft :size="20" /></button>
    </div>
  </section>
</template>

<style scoped>
.offer { isolation: isolate; }
.panel { height: 330px; padding: 34px clamp(18px, 4vw, 54px); }
h2 { font-size: clamp(18px, 1.8vw, 24px); }
.panel p { font-size: 14px; color: var(--muted); line-height: 1.5; }
.controls { display: flex; justify-content: space-between; align-items: center; }
.cards { position: relative; margin: -196px clamp(18px, 4vw, 54px) 0; }
.cards > ul { --item: calc((100% - 60px) / 4); }
.tab { position: absolute; top: 46%; width: 46px; height: 46px; display: grid; place-items: center; border-radius: 99px; background: var(--ink); color: #fff; }
.tab:hover:enabled { background: var(--accent); color: var(--ink); }
.tab:disabled { opacity: 1; color: rgb(255 255 255 / 0.4); }
.first { right: -23px; }
.last { left: -23px; }
@media (max-width: 1180px) { .cards > ul { --item: minmax(262px, 1fr); } }
@media (max-width: 720px) {
  .panel { height: 400px; padding: 96px 16px 0; }
  .controls { flex-direction: column; gap: 14px; }
  .cards { margin: -176px 14px 0; }
  .tab { top: 38%; }
}
</style>
