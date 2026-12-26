<script setup lang="ts">
import type { Customer } from '~/types/panel'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp()
const { query, data, isBusy, error, refresh, change } = usePanelList<Customer>('customers', [], asked => $panel.customers(asked))
</script>

<template>
  <div>
    <PanelHeading title="مشتری‌ها" text="هر کس که سفارش داده، با عضویت یا بی‌عضویت. پرخریدترین‌ها اول."><PanelSearch :value="query.search as string" label="نام یا موبایل" @search="change({ search: $event })" /></PanelHeading>
    <PanelTiles v-slot="{ row }" :page="data" :row-key="row => row.phone" label="مشتری‌ها" :size="270" :is-busy="isBusy" :error="error" @turn="change({ page: $event })" @retry="refresh()">
      <article :class="{ regular: row.orders > 2 }">
        <h2><NuxtLink :to="`/panel/orders?search=${row.phone}`">{{ row.full_name }}</NuxtLink></h2>
        <p>{{ row.city }}، <bdi>{{ formatDigits(row.phone) }}</bdi></p>
        <b>{{ formatNumber(row.spent) }}</b>
        <footer><span>تومان در {{ formatNumber(row.orders) }} خرید</span><span>آخرین: {{ formatMoment(row.last_order_at) }}</span></footer>
      </article>
    </PanelTiles>
    <UiNotice v-if="data && !data.count" icon="people" :title="query.search ? 'کسی با این مشخصات نیست' : 'هنوز کسی خرید نکرده'"><UiButton v-if="query.search" to="/panel/customers">دیدن همه</UiButton></UiNotice>
  </div>
</template>

<style scoped>
article { position: relative; padding: 18px 20px; border-radius: var(--round-l); background: var(--surface); }
/* who came back more than twice */
.regular { background: var(--tint); }
@media (hover: hover) { article:hover { background: var(--tint-deep); } }
h2 a::after { content: ''; position: absolute; inset: 0; border-radius: var(--round-l); }
p, footer { font-size: var(--size-s); color: var(--muted); }
b { display: block; margin-top: 14px; font: 700 var(--size-xl)/1.4 var(--display); }
footer { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 10px; }
</style>
