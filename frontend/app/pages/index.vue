<script setup lang="ts">
import { Backpack, Flame, Percent } from '@lucide/vue'

const { data, error, refresh } = useHomeData()
const shelves = computed(() => data.value?.shelves)
const find = (slug: string) => Object.values(shelves.value ?? {}).flat().find(product => product.slug === slug)
</script>

<template>
  <div>
    <HomeCategoryRail :models="shelves?.models ?? []" :sale="shelves?.sale ?? []" />
    <template v-if="data && shelves">
      <HomeHero :products="shelves.newest" />
      <HomeJourney />
      <HomeShelf id="shop" title="کوهنوردی" subtitle="پرفروش‌ترین محصولات" :icon="Backpack" :products="shelves.popular" more="/shop?ordering=-popular" />
      <HomeCategories />
      <HomeOffer :products="shelves.weekly" />
      <HomeShoeBanner v-if="find('shoe')" :product="find('shoe')!" />
      <HomePromo :products="shelves.models" />
      <HomeCompare />
      <HomeShelf title="تخفیف‌دارها" subtitle="تا وقتی موجود است" :icon="Percent" :products="shelves.sale" more="/shop?on_sale=true" />
      <HomeScenes :products="[find('tent'), find('sleep'), find('pack')]" />
      <HomeAbout />
      <HomeShelf title="کوهنوردی" subtitle="برای مسیرهای فنی‌تر" :icon="Flame" :products="shelves.climbing" more="/shop?category=climbing" snowy />
      <HomeCampBanner />
      <HomeBlog :articles="data.articles" />
    </template>
    <div v-else-if="error" class="page failed" role="alert">
      <p>محصولات بارگذاری نشد.</p>
      <UiButton @click="refresh()">دوباره امتحان کن</UiButton>
    </div>
  </div>
</template>

<style scoped>
.failed { display: grid; justify-items: center; gap: 16px; padding-block: 90px; }
</style>
