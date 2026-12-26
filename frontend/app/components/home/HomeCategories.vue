<script setup lang="ts">
/** The largest categories, each with a photo of one of its own products. */
const COUNT = 5
const { data: categories } = useCategories()
const picks = computed(() => categories.value.filter(({ picture }) => picture)
  .toSorted((a, b) => b.product_count - a.product_count).slice(0, COUNT))
</script>

<template>
  <section class="page section">
    <SectionHeading title="دسته‌ها" more="/shop" />
    <ul>
      <li v-for="category in picks" :key="category.slug">
        <NuxtLink :to="`/shop?category=${category.slug}`">
          <UiIcon :name="categoryIcon(category.slug)" :size="40" />
          <b>{{ category.name }}</b>
          <span>{{ formatNumber(category.product_count) }} کالا</span>
          <img :src="assetUrl(category.picture!)" alt="" loading="lazy">
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
/* one large block and four smaller ones, each in a colour of its own */
ul { display: grid; grid-template: repeat(2, 236px) / 1.5fr 1fr 1fr; gap: 14px; }
li:first-child { grid-row: span 2; }
a { position: relative; display: flex; flex-direction: column; align-items: flex-start; height: 100%; padding: 22px 24px; border-radius: var(--round-l); overflow: hidden; background: var(--tint); }
li:nth-child(1) a { background: var(--accent); --icon-mark: #fff; }
li:nth-child(3) a { background: var(--brand); color: #fff; }
li:nth-child(4) a { background: var(--ink); color: #fff; }
li:nth-child(5) a { background: var(--accent-tint); }
b { margin-top: 10px; font: 700 21px/1.5 var(--display); }
a:hover b { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 6px; }
span { font-size: 15px; }
img { position: absolute; left: 14px; bottom: 14px; width: 62%; height: 66%; object-fit: contain; object-position: left bottom; }
li:first-child img { width: 78%; height: 68%; }
li:first-child b { font-size: 32px; }
@media (max-width: 860px) {
  ul { grid-template: 280px repeat(2, 200px) / 1fr 1fr; gap: 10px; }
  li:first-child { grid-row: auto; grid-column: 1 / -1; }
  li:first-child img { width: 56%; height: 82%; }
  a { padding: 16px 18px; }
  b { font-size: 18px; }
}
</style>
