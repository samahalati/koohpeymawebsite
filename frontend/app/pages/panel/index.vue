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
    <UiNotice v-if="error" icon="warning" title="آمار باز نشد" :text="error.message"><UiButton @click="refresh()">دوباره</UiButton></UiNotice>
    <p v-else-if="!data" role="status">در حال آوردن…</p>
    <div v-else class="desk" :class="{ busy: status === 'pending' }">
      <SalesBlock v-model="days" class="sales" :data="data" />

      <PanelCard class="waiting" icon="waiting" :title="data.todo.to_ship ? `${formatNumber(data.todo.to_ship)} سفارش آمادهٔ ارسال` : 'سفارشی برای ارسال نیست'">
        <template #tools><NuxtLink v-if="data.todo.to_ship > data.waiting.length" class="link" to="/panel/orders?status=paid">همه</NuxtLink></template>
        <div v-if="data.waiting.length" class="tiles parcels"><ParcelTile v-for="order in data.waiting" :key="order.code" :order="order" :when="formatWait(order.paid_at)" :is-late="isLate(order)" /></div>
        <p v-else>همهٔ سفارش‌های پرداخت‌شده فرستاده شده‌اند.</p>
      </PanelCard>

      <PanelCard class="top" icon="best" :title="`پرفروش‌های ${formatNumber(data.days)} روز`">
        <ol v-if="data.top_products.length">
          <li v-for="product in data.top_products" :key="product.id">
            <NuxtLink :to="productPage(product)">
              <img v-if="product.image" :src="assetUrl(product.image)" alt="">
              <b>{{ product.name }}</b><span>{{ formatNumber(product.quantity) }} عدد</span><span>{{ formatShort(product.sales) }} تومان</span>
            </NuxtLink>
          </li>
        </ol>
        <p v-else>در این بازه فروشی نبوده است.</p>
      </PanelCard>

      <div class="aside">
        <PanelCard class="low" icon="low" title="رو به اتمام">
          <template #tools><NuxtLink v-if="data.todo.low_stock > data.low_stock.length" class="link" to="/panel/products?state=low">هر {{ formatNumber(data.todo.low_stock) }} کالا</NuxtLink></template>
          <ul v-if="data.low_stock.length">
            <li v-for="product in data.low_stock" :key="product.id">
              <NuxtLink :to="productPage(product)" :title="`${product.kind} ${product.name}`">
                <ProductThumb :image="product.image" :size="64" />
                <span class="marks" aria-hidden="true"><i v-for="n in FEW" :key="n" :class="{ left: n <= product.stock }" /></span>
                <b>{{ product.name }}</b><span>{{ product.stock ? `${formatNumber(product.stock)} عدد` : 'تمام شد' }}</span>
              </NuxtLink>
            </li>
          </ul>
          <p v-else>از هر کالا بیشتر از پنج عدد داری.</p>
        </PanelCard>

        <PanelCard class="messages" icon="messages" title="پیام‌های بی‌جواب">
          <template #tools><NuxtLink class="link" to="/panel/messages">همه</NuxtLink></template>
          <article v-for="message in data.messages" :key="message.id">
            <p>{{ message.message }}</p>
            <footer><b>{{ message.name }}</b><a :href="`tel:${message.phone}`"><UiIcon name="phone" :size="18" /><bdi>{{ formatDigits(message.phone) }}</bdi></a><button type="button" class="link" :disabled="isBusy" @click="answer(message)">جواب دادم</button></footer>
          </article>
          <p v-if="!data.messages.length">پیام بی‌جوابی نداری.</p>
        </PanelCard>
      </div>

      <section class="latest">
        <header><h2><PanelIcon name="orders" :size="22" />آخرین سفارش‌ها</h2><NuxtLink class="link" to="/panel/orders">همه</NuxtLink></header>
        <div v-if="data.latest_orders.length" class="tiles"><ParcelTile v-for="order in data.latest_orders" :key="order.code" :order="order" :when="formatMoment(order.created_at)" /></div>
        <p v-else>هنوز سفارشی ثبت نشده است.</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
h1 { margin-bottom: 16px; font-size: var(--size-xl); }
.desk { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: max(8px, 12 * var(--u)); }
.busy { opacity: 0.55; }
.sales { grid-column: span 7; }
.waiting { grid-column: span 5; --parcel: var(--white); }
.waiting :deep(h2) { color: var(--accent-ink); }
.parcels { --most: 1; --between: 10px; }
.latest .tiles { --most: 3; --least: 220px; }
.aside { grid-column: span 5; min-width: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: max(8px, 12 * var(--u)); align-content: stretch; }
.low ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(max(52px, 76 * var(--u)), 1fr)); gap: calc(16 * var(--u)) calc(12 * var(--u)); }
.low a { display: grid; justify-items: center; text-align: center; font-size: var(--size-s); }
.low a :deep(img) { width: 100% !important; }
.low b, .top b { max-width: 100%; flex: none; display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 2; line-clamp: 2; overflow-wrap: anywhere; }
@media (hover: hover) { .low a:hover b, .top a:hover b { color: var(--brand); } }
.marks { display: flex; gap: 4px; width: 100%; margin-block: 8px 4px; }
.marks i { flex: 1; height: 6px; background: var(--line); }
.marks .left { background: var(--accent-deep); }
.top { grid-column: span 7; }
/* the best seller is the largest picture */
ol { display: grid; grid-template-columns: repeat(auto-fit, minmax(max(58px, 22%), 1fr)); grid-auto-rows: minmax(max(110px, 126 * var(--u)), auto); gap: max(4px, 8 * var(--u)); flex: 1; }
.top, .waiting { display: flex; flex-direction: column; }
.waiting .parcels { flex: 1; align-content: start; }
ol li:first-child { grid-area: span 2 / span 2; }
ol a { display: flex; flex-direction: column; height: 100%; padding: max(4px, 12 * var(--u)); border-radius: var(--round-s); background: var(--white); font-size: var(--size-s); }
ol img { flex: 1; min-height: 0; width: 100%; margin-bottom: 8px; object-fit: contain; }
ol b { font-size: var(--size-s); }
ol li:first-child b { font-size: var(--size-l); }
ol span { color: var(--muted); }
.messages article { padding: calc(12 * var(--f)) max(8px, 16 * var(--u)); border-radius: var(--round-s); background: var(--white); }
.messages article + article { margin-top: 8px; }
.messages article p { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; font-size: var(--size-m); }
footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0 12px; margin-top: 8px; font-size: var(--size-s); }
footer b { flex-basis: 100%; }
footer a { display: inline-flex; align-items: center; gap: 4px; min-height: 38px; font-weight: 600; }
.latest { grid-column: 1 / -1; margin-top: 12px; }
.latest header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; padding-inline-end: 8px; }
.latest h2 { display: flex; align-items: center; gap: 8px; }
</style>
