<script setup lang="ts">
/** The names lead; the photo beside them belongs to the name under the pointer or the focus. */
const { data: categories } = useCategories()
const at = ref(0)
const photoOf = (index: number) => categories.value[index]?.stories[0]?.image ?? categories.value[index]?.image
</script>

<template>
  <section v-if="categories.length" id="categories" class="page section index">
    <div class="photo" aria-hidden="true">
      <img v-for="(category, i) in categories" :key="category.slug" :class="{ shown: i === at }" :src="assetUrl(photoOf(i)!)" alt="" loading="lazy">
    </div>
    <div>
      <h2>دسته‌ها</h2>
      <ul>
        <li v-for="(category, i) in categories" :key="category.slug">
          <NuxtLink :to="`/shop?category=${category.slug}`" :class="{ on: i === at }" @mouseenter="at = i" @focus="at = i">
            <UiIcon :name="gearIcon(category.slug)" :size="24" />{{ category.name }}<small>{{ formatNumber(category.product_count) }}<span class="visually-hidden"> کالا</span></small>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.index { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: clamp(28px, 6vw, 96px); align-items: center; scroll-margin-top: 90px; }
.photo { order: 1; position: relative; aspect-ratio: 4 / 5; max-height: 560px; border-radius: var(--round-l); overflow: hidden; background: var(--tint); }
.photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 0.2s; }
.photo .shown { opacity: 1; }
h2 { margin-bottom: 10px; font-size: var(--size-l); color: var(--muted); }
ul { columns: 2; column-gap: 40px; }
a { display: flex; align-items: center; gap: 14px; min-height: 68px; padding-block: 8px; font: 700 var(--size-title)/1.5 var(--display); break-inside: avoid; }
@media (hover: hover) { a:hover { color: var(--brand); } }
@media (min-width: 861px) { .on { color: var(--brand); } }
small { font: 400 var(--size-m) var(--text); color: var(--muted); }
@media (max-width: 860px) {
  .index { grid-template-columns: minmax(0, 1fr); }
  .photo { display: none; }
  ul { column-gap: 18px; }
  a { gap: 12px; min-height: 66px; font-size: var(--size-l); }
  small { display: none; }
}
</style>
