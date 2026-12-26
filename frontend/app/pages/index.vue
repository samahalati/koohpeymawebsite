<script setup lang="ts">
const { data, error, refresh } = useHomeData()
const shelves = computed(() => data.value?.shelves)
const shoe = computed(() => shelves.value?.models.find(({ slug, model_url }) => slug === 'shoe' && model_url))
</script>

<template>
  <div>
    <HomeCategoryRail :models="shelves?.models ?? []" :sale="shelves?.sale ?? []" />
    <template v-if="data && shelves">
      <HomeHero />
      <HomeShelf title="پرفروش‌ها" :products="shelves.popular" more="/shop?ordering=-popular" />
      <HomeJourney :products="shelves.path" />
      <HomeCategories />
      <HomeOffer :products="shelves.weekly" />
      <HomeCompare :products="data.packs" />
      <HomeShoeBanner v-if="shoe" :product="shoe" />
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
