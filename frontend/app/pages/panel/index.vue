<script setup lang="ts">
import type { Message, Period, TopProduct, WaitingOrder } from '~/types/panel'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp(), { attempt, isBusy } = useAttempt()
const days = ref<Period>(30)
const { data, error, status, refresh } = useAsyncData('panel-dashboard', () => $panel.dashboard(days.value), { watch: [days] })

const today = Date.now(), LATE = 2 * 864e5, FEW = 5
const isLate = ({ paid_at }: WaitingOrder) => today - Date.parse(paid_at) >= LATE
const productPage = ({ id }: Pick<TopProduct, 'id'>) => `/panel/products/${id}`

async function answer({ id }: Message) {
  if (await attempt(() => $panel.markAnswered(id, true), 'جواب‌داده شد')) await Promise.all([refresh(), refreshNuxtData('panel-todo')])
}
</script>

<template>
  <div>
    <h1>{{ formatWeekday(today) }} {{ formatShortDate(today) }}</h1>
    <UiNotice v-if="error" title="آمار باز نشد" :text="error.message"><UiButton @click="refresh()">دوباره</UiButton></UiNotice>
    <p v-else-if="!data" role="status">در حال آوردن…</p>
    <div v-else class="desk" :class="{ busy: status === 'pending' }">
      <SalesBlock v-model="days" class="sales" :data="data" />

      <PanelCard tone="accent" class="waiting" :title="data.todo.to_ship ? `${formatNumber(data.todo.to_ship)} بسته باید فرستاده شود` : 'بسته‌ای نمانده'">
        <template #tools><NuxtLink v-if="data.todo.to_ship > data.waiting.length" to="/panel/orders?status=paid">همه</NuxtLink></template>
        <div v-if="data.waiting.length" class="parcels"><ParcelTile v-for="order in data.waiting" :key="order.code" :order="order" :when="formatWait(order.paid_at)" :is-late="isLate(order)" /></div>
        <p v-else>همهٔ سفارش‌های پرداخت‌شده فرستاده شده‌اند.</p>
      </PanelCard>

      <PanelCard class="top" :title="`پرفروش‌های ${formatNumber(data.days)} روز`">
        <ol v-if="data.top_products.length">
          <li v-for="product in data.top_products" :key="product.id">
            <NuxtLink :to="productPage(product)">
              <img v-if="product.image" :src="assetUrl(product.image)" alt="">
              <b>{{ product.name }}</b><span>{{ formatNumber(product.quantity) }} عدد، {{ formatShort(product.sales) }} تومان</span>
            </NuxtLink>
          </li>
        </ol>
        <p v-else>در این بازه فروشی نبوده است.</p>
      </PanelCard>

      <div class="aside">
        <PanelCard tone="tint" class="low" title="رو به اتمام">
          <template #tools><NuxtLink v-if="data.todo.low_stock > data.low_stock.length" to="/panel/products?state=low">هر {{ formatNumber(data.todo.low_stock) }} کالا</NuxtLink></template>
          <ul v-if="data.low_stock.length">
            <li v-for="product in data.low_stock" :key="product.id">
              <NuxtLink :to="productPage(product)" :title="`${product.kind} ${product.name}`">
                <ProductThumb :image="product.image" :size="92" />
                <span class="marks" aria-hidden="true"><i v-for="n in FEW" :key="n" :class="{ left: n <= product.stock }" /></span>
                <b>{{ product.name }}</b><span>{{ product.stock ? `${formatNumber(product.stock)} عدد` : 'تمام شد' }}</span>
              </NuxtLink>
            </li>
          </ul>
          <p v-else>از هر کالا بیشتر از پنج عدد داری.</p>
        </PanelCard>

        <PanelCard tone="brand" class="messages" :title="data.todo.messages ? 'جواب می‌خواهند' : 'پیام‌ها'">
          <template #tools><NuxtLink to="/panel/messages">همه</NuxtLink></template>
          <article v-for="message in data.messages" :key="message.id">
            <p>{{ message.message }}</p>
            <footer><b>{{ message.name }}</b><a :href="`tel:${message.phone}`"><UiIcon name="phone" :size="18" /><bdi>{{ formatDigits(message.phone) }}</bdi></a><button type="button" :disabled="isBusy" @click="answer(message)">جواب دادم</button></footer>
          </article>
          <p v-if="!data.messages.length">پیام بی‌جوابی نداری.</p>
        </PanelCard>
      </div>

      <section class="latest">
        <header><h2>آخرین سفارش‌ها</h2><NuxtLink to="/panel/orders">همه</NuxtLink></header>
        <div v-if="data.latest_orders.length" class="parcels"><ParcelTile v-for="order in data.latest_orders" :key="order.code" :order="order" :when="formatMoment(order.created_at)" /></div>
        <p v-else>هنوز سفارشی ثبت نشده است.</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
h1 { margin-bottom: 18px; font-size: 28px; }
.desk { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 14px; }
.busy { opacity: 0.55; }
.sales { grid-column: span 7; }
.waiting { grid-column: span 5; --parcel: #fff; }
.parcels { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(200px, 100%), 1fr)); gap: 10px; }
.aside { grid-column: span 5; display: grid; gap: 14px; align-content: stretch; }
.low ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 16px 12px; }
.low a { display: grid; justify-items: center; text-align: center; font-size: 14px; }
.low a :deep(img) { width: 100% !important; }
.low b, .top b { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.low a:hover b, .top a:hover b { text-decoration: underline; text-underline-offset: 5px; }
.marks { display: flex; gap: 4px; width: 100%; margin-block: 8px 4px; }
.marks i { flex: 1; height: 7px; background: #fff; }
.marks .left { background: var(--accent-deep); }
.top { grid-column: span 7; }
/* the best seller is the largest picture */
ol { display: grid; grid-template-columns: 2fr 1fr 1fr; grid-auto-rows: minmax(214px, 1fr); gap: 10px; flex: 1; }
.top, .waiting { display: flex; flex-direction: column; }
.waiting .parcels { flex: 1; }
ol li:first-child { grid-row: span 2; }
ol a { display: flex; flex-direction: column; height: 100%; padding: 12px; border-radius: 14px; background: #fff; font-size: 13px; }
ol img { flex: 1; min-height: 0; width: 100%; margin-bottom: 8px; object-fit: contain; }
ol b { font-size: 14px; }
ol li:first-child b { font-size: 20px; }
ol span { color: var(--muted); }
.messages article { padding: 14px 16px; border-radius: 14px; background: var(--brand-deep); }
.messages article + article { margin-top: 10px; }
.messages article p { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; font-size: 15px; }
footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0 12px; margin-top: 8px; font-size: 14px; }
footer b { flex-basis: 100%; }
footer a, footer button { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; font-weight: 700; }
footer button { text-decoration: underline; text-underline-offset: 6px; }
.latest { grid-column: 1 / -1; margin-top: 22px; }
.latest header { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 12px; }
.latest header a { font-weight: 700; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 6px; }
@media (max-width: 1120px) {
  .sales, .waiting, .top, .aside { grid-column: 1 / -1; }
  .aside { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 760px) {
  .aside { grid-template-columns: minmax(0, 1fr); }
  h1 { font-size: 24px; }
  .waiting .parcels { grid-template-columns: 1fr 1fr; }
  ol { grid-template-columns: 1fr 1fr; grid-auto-rows: 180px; }
  ol li:first-child { grid-row: auto; grid-column: 1 / -1; }
}
@media (max-width: 420px) { .waiting .parcels { grid-template-columns: minmax(0, 1fr); } }
</style>
