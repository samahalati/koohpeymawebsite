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
            <UiIcon :name="gearIcon(category.slug)" :size="24" />{{ category.name }}
          </NuxtLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.index { display: grid; grid-template-columns: minmax(0, 1fr) calc(39.7% - 34px); gap: clamp(14px, 7vw, 96px); align-items: center; scroll-margin-top: 90px; }
.photo { order: 1; position: relative; aspect-ratio: 4 / 5; max-height: 560px; border-radius: var(--round-l); overflow: hidden; background: var(--tint); }
.photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 0.2s; }
.photo .shown { opacity: 1; }
h2 { margin-bottom: 10px; font-size: var(--size-l); color: var(--muted); }
ul { columns: 2; column-gap: calc(40 * var(--u)); }
a { display: flex; align-items: center; gap: max(5px, 14 * var(--u)); min-height: clamp(42px, 31.6px + 2.66vw, 68px); font: 700 clamp(13px, 4.6px + 2.15vw, 34px)/1.5 var(--display); break-inside: avoid; }
@media (hover: hover) { a:hover { color: var(--brand); } }
.on { color: var(--brand); }
</style>
