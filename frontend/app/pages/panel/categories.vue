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
    <div class="list">
      <CategoryForm v-if="open === 'new'" :position="categories.length" @saved="saved" @close="open = null" />
      <template v-for="category in categories" :key="category.id">
        <CategoryForm v-if="open === category.id" :category="category" :position="category.position" @saved="saved" @close="open = null" />
        <article v-else>
          <img :src="assetUrl(category.image)" alt="">
          <div><h2>{{ category.name }}</h2><p>{{ formatNumber(category.product_count) }} کالا، {{ category.stories.length ? `${formatNumber(category.stories.length)} عکس استوری` : 'بدون استوری' }}</p></div>
          <button type="button" :aria-label="`ویرایش ${category.name}`" @click="open = category.id"><UiIcon name="pencil" :size="17" />ویرایش</button>
        </article>
      </template>
    </div>
  </div>
</template>

<style scoped>
.list { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(210px, 100%), 1fr)); gap: 14px; }
.list > .card { grid-column: 1 / -1; }
article { display: grid; justify-items: center; padding: 22px 16px 12px; border-radius: var(--round-l); background: var(--surface); text-align: center; }
img { width: 104px; height: 104px; margin-bottom: 12px; border-radius: 50%; object-fit: cover; }
p { font-size: var(--size-s); color: var(--muted); }
button:not(.button) { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; margin-top: 10px; padding-inline: 18px; border-radius: var(--round-control); background: #fff; font-weight: 700; }
@media (hover: hover) { button:not(.button):hover { background: var(--tint); } }
</style>
