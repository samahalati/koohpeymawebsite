<script setup lang="ts">
const { data: categories } = useCategories()
</script>

<template>
  <section v-if="categories.length" id="categories" class="page section">
    <SectionHeading title="دسته‌ها" />
    <ul v-arrive class="tiles">
      <li v-for="category in categories" :key="category.slug">
        <NuxtLink :to="`/shop?category=${category.slug}`"><img :src="assetUrl(category.picture ?? category.image)" alt="" loading="lazy"><span>{{ category.name }}</span></NuxtLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.section { scroll-margin-top: 90px; container-type: inline-size; }
.tiles { --most: 5; --least: 58px; --between: max(6px, 12 * var(--u)); }
a { display: flex; flex-wrap: wrap; align-items: center; align-content: start; gap: 2px 12px; height: 100%; padding: 8px max(4px, 12 * var(--u)); border: 1px solid var(--line); border-radius: var(--round-l); font-weight: 600; }
@media (hover: hover) { a:hover { border-color: var(--edge-field); } }
img { width: max(40px, 52 * var(--u)); height: max(40px, 52 * var(--u)); margin-inline: auto; object-fit: contain; transition: scale 0.4s var(--ease-pop), rotate 0.4s var(--ease-pop); }
@media (hover: hover) { a:hover img { scale: 1.2; rotate: -6deg; } }
span { flex: 1 0 min(100%, 100px); }
@container (max-width: 700px) { span { text-align: center; font-size: var(--size-s); line-height: 1.5; } }
</style>
