<script setup lang="ts">
const { data, error, refresh } = useHomeData()
const shelves = computed(() => data.value?.shelves)
</script>

<template>
  <div>
    <HomeCategoryRail :models="shelves?.models ?? []" :sale="shelves?.sale ?? []" />
    <template v-if="data && shelves">
      <HomeHero :products="shelves.gear" />
      <HomeJourney :products="shelves.gear" />
      <HomeShelf id="shop" title="پرفروش‌ها" :products="shelves.popular" more="/shop?ordering=-popular" />
      <HomeOffer :products="shelves.weekly" />
      <HomeCategories />
      <HomeCompare :products="data.packs" />
      <div class="page section pair">
        <HomeShoeBanner v-if="shelves.shoe[0]" :product="shelves.shoe[0]" />
        <HomeAbout />
      </div>
      <HomeBlog :articles="data.articles" />
    </template>
    <div v-else-if="error" class="page failed" role="alert">
      <p>محصولات بارگذاری نشد.</p>
      <UiButton @click="refresh()">دوباره امتحان کن</UiButton>
    </div>
  </div>
</template>

<style scoped>
.pair { display: grid; grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: max(14px, 28 * var(--u)); }
.failed { display: grid; justify-items: center; gap: 16px; padding-block: 90px; }
</style>
