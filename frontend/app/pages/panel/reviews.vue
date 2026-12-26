<script setup lang="ts">
import { Trash2 } from '@lucide/vue'
import type { PanelReview } from '~/types/panel'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp(), { ask } = useConfirm(), { attempt } = useAttempt()
const { data, isBusy, error, refresh, change } = usePanelList<PanelReview>('reviews', [], query => $panel.reviews(query))
const COLUMNS = [{ name: 'author', label: 'نویسنده' }, { name: 'product', label: 'کالا' }, { name: 'rating', label: 'امتیاز' }, { name: 'body', label: 'نظر' }, { name: 'tools', label: '', figure: true }]

async function remove({ id, author, slug }: PanelReview) {
  if (!await ask({ title: `نظر ${author} پاک شود؟`, text: 'از صفحهٔ کالا برداشته می‌شود و میانگین امتیاز عوض می‌شود.', action: 'پاک کردن' })) return
  if (await attempt(() => $panel.deleteReview(id), 'نظر پاک شد')) {
    clearNuxtData(`product-${slug}`)
    await refresh()
  }
}
</script>

<template>
  <div>
    <PanelHeading title="نظرها" />
    <PanelTable :columns="COLUMNS" :row-key="row => row.id" caption="نظرهای خریداران" :page="data" :is-busy="isBusy" :error="error" @turn="change({ page: $event })" @retry="refresh()">
      <template #author="{ row }"><b>{{ row.author }}</b><small>{{ formatMoment(row.created_at) }}</small></template>
      <template #product="{ row }"><NuxtLink :to="`/product/${row.slug}`">{{ row.product }}</NuxtLink></template>
      <template #rating="{ row }"><span class="rating">{{ formatNumber(row.rating) }} از ۵</span></template>
      <template #body="{ row }"><p>{{ row.body }}</p></template>
      <template #tools="{ row }"><button type="button" :aria-label="`پاک کردن نظر ${row.author}`" @click="remove(row)"><Trash2 :size="18" /></button></template>
      <template #empty><UiNotice title="هنوز نظری ثبت نشده" text="نظرهایی که زیر کالاها نوشته می‌شود، اینجا می‌آید." /></template>
    </PanelTable>
  </div>
</template>

<style scoped>
small { display: block; font-size: 13px; color: var(--muted); white-space: nowrap; }
a:hover { color: var(--brand); }
.rating { white-space: nowrap; }
p { max-width: 60ch; overflow-wrap: anywhere; }
button { width: 44px; height: 44px; display: inline-grid; place-items: center; border-radius: 50%; color: var(--danger); }
button:hover { background: var(--danger-tint); }
</style>
