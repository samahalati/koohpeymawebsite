<script setup lang="ts">
const { data, error, refresh } = useHomeData()
const shelves = computed(() => data.value?.shelves)
</script>

<template>
  <div>
    <HomeCategoryRail :models="shelves?.models ?? []" :sale="shelves?.sale ?? []" />
    <template v-if="data && shelves">
      <HomeHero :products="shelves.newest" />
      <HomeJourney />
      <HomeShelf id="shop" title="پرفروش‌ها" :products="shelves.popular" more="/shop?ordering=-popular" />
      <HomeCategories />
      <HomeOffer :products="shelves.weekly" />
      <HomeCompare :products="data.packs" />
      <HomeShoeBanner v-if="shelves.shoe[0]" :product="shelves.shoe[0]" />
      <HomeAbout />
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
