<script setup lang="ts">
import { Pencil, Plus } from '@lucide/vue'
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
      <UiButton v-if="open !== 'new'" tone="brand" @click="open = 'new'"><Plus :size="18" />دستهٔ تازه</UiButton>
    </PanelHeading>
    <div class="list">
      <CategoryForm v-if="open === 'new'" :position="categories.length" @saved="saved" @close="open = null" />
      <template v-for="category in categories" :key="category.id">
        <CategoryForm v-if="open === category.id" :category="category" :position="category.position" @saved="saved" @close="open = null" />
        <article v-else>
          <img :src="assetUrl(category.image)" alt="">
          <div><h2>{{ category.name }}</h2><p>{{ formatNumber(category.product_count) }} کالا، {{ category.stories.length ? `${formatNumber(category.stories.length)} عکس استوری` : 'بدون استوری' }}</p></div>
          <button type="button" :aria-label="`ویرایش ${category.name}`" @click="open = category.id"><Pencil :size="17" />ویرایش</button>
        </article>
      </template>
    </div>
  </div>
</template>

<style scoped>
.list { border-top: 1px solid var(--ink); }
.list > * { border-bottom: 1px solid var(--line); }
.list > .card { padding-block: 22px; }
article { display: flex; align-items: center; gap: 16px; padding-block: 10px; }
img { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; }
p { font-size: 14px; color: var(--muted); }
button:not(.button) { margin-inline-start: auto; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; color: var(--brand); font-weight: 600; }
button:not(.button):hover { text-decoration: underline; }
</style>
