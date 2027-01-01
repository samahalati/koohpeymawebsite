<script setup lang="ts">
import type { PanelCategory } from '~/types/panel'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp()
const { data: categories, refresh } = await usePageData('panel-categories', () => $panel.categories())
/** Which category's form is open; 'new' for one that does not exist yet. */
const open = ref<number | 'new' | null>(null)

async function saved(category?: PanelCategory) {
  clearNuxtData(key => key === 'home' || key === 'categories')
  await refresh()
  open.value = open.value === 'new' && category ? category.id : null
}
</script>

<template>
  <div>
    <PanelHeading title="دسته‌ها و استوری" text="دایره‌های بالای صفحهٔ اصلی همین دسته‌ها هستند. عکس‌های استوری با لمس دایره باز می‌شوند.">
      <UiButton v-if="open !== 'new'" @click="open = 'new'"><UiIcon name="plus" :size="18" />دستهٔ تازه</UiButton>
    </PanelHeading>
    <div class="tiles list">
      <CategoryForm v-if="open === 'new'" :position="categories.length" @saved="saved" @close="open = null" />
      <template v-for="category in categories" :key="category.id">
        <CategoryForm v-if="open === category.id" :category="category" :position="category.position" @saved="saved" @close="open = null" />
        <article v-else>
          <img :src="assetUrl(category.image)" alt="">
          <div><h2><UiIcon :name="gearIcon(category)" :size="18" />{{ category.name }}</h2><p>{{ formatNumber(category.product_count) }} کالا، {{ category.stories.length ? `${formatNumber(category.stories.length)} عکس استوری` : 'بدون استوری' }}</p></div>
          <button type="button" :aria-label="`ویرایش ${category.name}`" @click="open = category.id"><UiIcon name="pencil" :size="17" />ویرایش</button>
        </article>
      </template>
    </div>
  </div>
</template>

<style scoped>
.list { --most: 5; }
.list > .card { grid-column: 1 / -1; }
article { display: grid; justify-items: center; padding: calc(20 * var(--f)) 8px calc(12 * var(--f)); border-radius: var(--round-l); background: var(--surface); text-align: center; }
img { width: max(64px, 104 * var(--u)); height: max(64px, 104 * var(--u)); margin-bottom: 12px; border-radius: 50%; object-fit: cover; }
h2 { display: flex; align-items: center; justify-content: center; gap: 4px; }
p { font-size: var(--size-s); color: var(--muted); }
button:not(.button) { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; margin-top: 8px; padding-inline: 16px; border-radius: var(--round-control); background: var(--white); font-weight: 700; }
@media (hover: hover) { button:not(.button):hover { background: var(--tint); } }
</style>
