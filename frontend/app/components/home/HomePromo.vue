<script setup lang="ts">
import { ChevronLeft } from '@lucide/vue'
import type { ProductCard } from '~/types/shop'

const { products } = defineProps<{ products: ProductCard[] }>()
const rail = useTemplateRef<{ next: () => void, atEnd: boolean, previous: () => void }>('rail')
const star = computed(() => products.find(product => product.slug === 'lounger') ?? products[0])
const others = computed(() => products.filter(product => product !== star.value))
/** One button serves both ways: at the end it rolls back to the start. */
const roll = () => (rail.value?.atEnd ? rail.value.previous() : rail.value?.next())
</script>

<template>
  <section class="page section promo">
    <div class="stand">
      <p>بچرخان، بعد بخر</p>
      <h2>خرید لوازم کمپ سه‌بعدی</h2>
      <ModelStage v-if="star?.model_url" class="model" :model="star.model_url" :label="`نمای سه‌بعدی ${star.kind}`">
        <template #poster><ProductPicture :image="star.images[0]" alt="" /></template>
      </ModelStage>
      <UiButton to="/shop?has_model=true" tone="white" arrow>مشاهده بیشتر</UiButton>
      <button type="button" class="bump" :aria-label="rail?.atEnd ? 'برگشت به اول ردیف' : 'محصولات بعدی'" @click="roll"><ChevronLeft :size="20" :class="{ back: rail?.atEnd }" /></button>
    </div>
    <div class="rail" :class="{ end: rail?.atEnd }">
      <UiCarousel ref="rail" :items="others" label="کالاهای دارای نمای سه‌بعدی">
        <template #default="{ item }"><ProductCard :product="item" variant="buy" /></template>
      </UiCarousel>
    </div>
  </section>
</template>

<style scoped>
.promo { display: grid; grid-template-columns: minmax(250px, 21%) minmax(0, 1fr); gap: 34px; }
.stand { position: relative; display: flex; flex-direction: column; align-items: center; padding: 26px 18px 24px; border-radius: 34px; background: var(--accent); text-align: center; }
.stand p { font-size: 15px; }
h2 { font-size: 21px; }
.model { flex: 1; width: 100%; min-height: 210px; }
.bump { position: absolute; left: -25px; top: 50%; translate: 0 -50%; width: 52px; height: 92px; display: grid; place-items: center start; padding-left: 8px; background: var(--accent); clip-path: path('M27 0C27 18 0 24 0 46s27 28 27 46h25V0z'); }
.bump:hover svg { translate: -3px; }
.bump svg { transition: rotate 0.3s, translate 0.2s; }
.back { rotate: 180deg; }
.rail { min-width: 0; mask: linear-gradient(to right, transparent, #000 14%); }
.rail.end { mask: none; }
.rail > ul { --item: clamp(214px, 25%, 250px); height: calc(100% + 44px); }
@media (max-width: 760px) { .promo { grid-template-columns: minmax(0, 1fr); } .bump { display: none; } }
</style>
