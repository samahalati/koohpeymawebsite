<script setup lang="ts">
import { Backpack, Snowflake, Percent } from '@lucide/vue'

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
      <HomeShelf id="shop" title="پرفروش‌ها" subtitle="بیشترین فروش تا امروز" :icon="Backpack" :products="shelves.popular" more="/shop?ordering=-popular" />
      <HomeCategories />
      <HomeOffer :products="shelves.weekly" />
      <HomeShoeBanner v-if="find('shoe')" :product="find('shoe')!" />
      <HomePromo :products="shelves.models.filter(({ slug }) => slug !== 'shoe')" />
      <HomeCompare />
      <HomeShelf title="تخفیف‌دارها" subtitle="تا تمام شدن موجودی" :icon="Percent" :products="shelves.sale" more="/shop?on_sale=true" />
      <HomeScenes :products="[find('tent'), find('sleep'), find('pack')]" />
      <HomeAbout />
      <HomeShelf title="برای کوه زمستانی" subtitle="بوت، کاپشن، چادر، کلاه و طناب" :icon="Snowflake" :products="shelves.winter" more="/shop" snowy />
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
