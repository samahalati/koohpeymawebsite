<script setup lang="ts">
import type { PanelReview } from '~/types/panel'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp(), { ask } = useConfirm(), { attempt } = useAttempt()
const { data, isBusy, error, refresh, change } = usePanelList<PanelReview>('reviews', [], query => $panel.reviews(query))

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
    <PanelTiles v-slot="{ row }" :page="data" :row-key="row => row.id" label="نظرهای خریداران" :size="320" :is-busy="isBusy" :error="error" @turn="change({ page: $event })" @retry="refresh()">
      <article :class="{ low: row.rating < 3 }">
        <header><b>{{ formatNumber(row.rating) }}<small> از ۵</small></b><NuxtLink :to="`/product/${row.slug}`">{{ row.product }}</NuxtLink></header>
        <p>{{ row.body }}</p>
        <footer><span>{{ row.author }}، {{ formatMoment(row.created_at) }}</span><button type="button" :aria-label="`پاک کردن نظر ${row.author}`" @click="remove(row)"><UiIcon name="trash" :size="20" /></button></footer>
      </article>
    </PanelTiles>
    <UiNotice v-if="data && !data.count" icon="message" title="هنوز نظری ثبت نشده" text="نظرهایی که زیر کالاها نوشته می‌شود، اینجا می‌آید." />
  </div>
</template>

<style scoped>
article { display: flex; flex-direction: column; min-width: 0; padding: 18px 20px 10px; border-radius: var(--round-l); background: var(--surface); }
.low { background: var(--accent-tint); }
header, footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
header b { font: 700 var(--size-xl)/1.4 var(--display); }
small { font-size: var(--size-s); font-weight: 400; }
a { color: var(--brand); font-weight: 700; }
p { flex: 1; margin-block: 8px; font-size: var(--size-m); overflow-wrap: anywhere; }
footer { font-size: var(--size-s); color: var(--muted); }
button { width: 44px; height: 44px; display: grid; place-items: center; border-radius: var(--round-control); color: var(--ink); }
@media (hover: hover) { button:hover { background: var(--danger-tint); color: var(--danger); } }
</style>
