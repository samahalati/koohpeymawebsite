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
.list { display: grid; gap: 12px; }
article { display: flex; align-items: center; gap: 18px; padding: 14px 20px; border-radius: 22px; background: #fff; }
img { width: 66px; height: 66px; border-radius: 50%; object-fit: cover; }
h2 { font-size: 17px; }
p { font-size: 14px; color: var(--muted); }
button:not(.button) { margin-inline-start: auto; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 4px 18px; border-radius: 99px; background: var(--surface); font-size: 14px; font-weight: 600; }
button:not(.button):hover { background: var(--tint); }
</style>
