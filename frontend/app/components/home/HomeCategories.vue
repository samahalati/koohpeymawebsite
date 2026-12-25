<script setup lang="ts">
import { Compass } from '@lucide/vue'

/** One picture per category that shows the thing itself, not a scene. */
const PICKS = { tents: 'canopy-0', packs: 'haul-0', furniture: 'chair-0', footwear: 'boot-0', water: 'flask-0' } as const
const { data: categories } = useCategories()
const picks = computed(() => Object.entries(PICKS).flatMap(([slug, image]) => {
  const category = categories.value.find(each => each.slug === slug)
  return category ? [{ ...category, image: `/media/products/${image}.webp` }] : []
}))
</script>

<template>
  <section class="page section band">
    <UiStepped class="ground" :lower="66" :drop="80" :radius="22" />
    <SectionHeading title="دسته‌بندی محصولات" subtitle="از کجا شروع می‌کنی؟" :icon="Compass" more="/shop" />
    <ul>
      <li v-for="category in picks" :key="category.slug">
        <NuxtLink :to="`/shop?category=${category.slug}`">
          <svg class="squiggle" viewBox="0 0 200 80" aria-hidden="true"><path d="M4 66c22-6 20-30 38-30s14 22 30 20 24-34 46-30 12 24 30 20 20-32 46-38" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 7" /></svg>
          <img :src="assetUrl(category.image)" alt="" loading="lazy">
          <b class="count">{{ formatNumber(category.product_count) }}<span class="visually-hidden"> کالا</span></b>
          <span class="name"><UiStar />{{ category.name }}</span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.band { position: relative; padding: 24px 22px 0; isolation: isolate; }
/* the ground stops halfway down the cards, and steps down around the icon at its corner */
.ground { inset: 0 0 90px; }
ul { display: grid; grid-template-columns: repeat(5, 1fr); gap: 20px; }
a { position: relative; display: grid; justify-items: center; gap: 14px; padding: 24px 14px 20px; background: #fff; border-radius: var(--round-m); box-shadow: var(--lift); transition: transform 0.3s; }
a:hover { transform: translateY(-6px); }
img { position: relative; height: 122px; width: 76%; object-fit: contain; }
.squiggle { position: absolute; inset: 40px 0 auto; width: 100%; }
.count { position: absolute; top: 104px; left: 22%; min-width: 34px; height: 34px; border-radius: 50% 50% 50% 6px; background: var(--brand); color: #fff; display: grid; place-items: center; font-size: 15px; }
.name { display: flex; align-items: center; gap: 8px; font-weight: 700; }
.name svg { color: var(--accent); }
@media (max-width: 900px) {
  .band { padding-inline: 0; }
  .ground { inset-inline: -10px; }
  ul { grid-auto-flow: column; grid-template-columns: none; grid-auto-columns: 178px; overflow-x: auto; scrollbar-width: none; padding-block: 8px 30px; margin-bottom: -20px; gap: 14px; }
}
</style>
