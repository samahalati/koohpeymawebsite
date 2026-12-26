<script setup lang="ts">
import type { OrderMove } from '~/types/panel'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp(), toast = useToastStore(), { ask } = useConfirm()
const code = String(useRoute().params.code)
const { data: order } = await usePageData(`panel-order-${code}`, () => $panel.order(code))
const tracking = ref('')
const { isBusy, attempt } = useAttempt()

const PATH = [['pending', 'ثبت سفارش'], ['paid', 'پرداخت'], ['shipped', 'ارسال'], ['delivered', 'تحویل']] as const
const reached = computed(() => (order.value.status === 'cancelled' ? (order.value.paid_at ? 1 : 0) : PATH.findIndex(([status]) => status === order.value.status)))
const address = computed(() => [order.value.province, order.value.city, order.value.address].join('، '))

async function move(step: OrderMove, done: string) {
  await attempt(async () => { order.value = await $panel.moveOrder(code, step) }, done)
  void refreshNuxtData('panel-todo')
}
async function cancel() {
  const text = order.value.paid_at
    ? 'کالاها به انبار برمی‌گردند. پول خودکار پس داده نمی‌شود؛ باید آن را از درگاه یا کارت‌به‌کارت برگردانی.'
    : 'کالاهای این سفارش به انبار برمی‌گردند.'
  if (await ask({ title: 'این سفارش لغو شود؟', text, action: 'لغو سفارش' })) await move({ status: 'cancelled' }, 'سفارش لغو شد')
}
async function copy() {
  const { full_name, phone, postal_code } = order.value
  await navigator.clipboard.writeText([full_name, phone, address.value, `کد پستی ${postal_code}`].join('\n')).then(() => toast.show('نشانی کپی شد'), () => toast.show('مرورگر اجازهٔ کپی نداد'))
}
const print = () => window.print()
</script>

<template>
  <div>
    <PanelHeading :title="`سفارش ${order.full_name}`" :back="{ to: '/panel/orders', label: 'سفارش‌ها' }">
      <bdi class="code">{{ order.code }}</bdi><OrderStatusBadge :status="order.status" :label="order.status_label" />
    </PanelHeading>
    <div class="layout">
      <div class="main">
        <PanelCard tone="ink" class="steps-card">
          <ol class="steps" :class="{ dead: order.status === 'cancelled' }">
            <li v-for="([status, label], i) in PATH" :key="status" :class="{ done: i <= reached }" :aria-current="i === reached ? 'step' : undefined">{{ label }}</li>
          </ol>
          <form v-if="order.status === 'paid'" class="next" @submit.prevent="move({ status: 'shipped', tracking_code: tracking }, 'ارسال ثبت شد')">
            <UiField v-model="tracking" label="کد رهگیری پست" hint="اگر بنویسی، خریدار آن را در صفحهٔ پیگیری می‌بیند." inputmode="numeric" autocomplete="off" maxlength="40" />
            <button type="submit" :disabled="isBusy">ثبت ارسال</button>
          </form>
          <div v-else-if="order.status === 'shipped'" class="next">
            <p>{{ order.tracking_code ? 'کد رهگیری پست:' : 'بدون کد رهگیری فرستاده شده است.' }} <bdi>{{ order.tracking_code }}</bdi></p>
            <button type="button" :disabled="isBusy" @click="move({ status: 'delivered' }, 'تحویل ثبت شد')">ثبت تحویل</button>
          </div>
          <p v-else-if="order.status === 'pending'" class="note">هنوز پرداخت نشده است. اگر پرداخت نشود، بعد از مدتی خودکار لغو می‌شود و کالاها به انبار برمی‌گردند.</p>
          <p v-else-if="order.status === 'cancelled'" class="note">این سفارش لغو شده و کالاهایش به انبار برگشته‌اند.</p>
          <p v-else-if="order.tracking_code" class="note">کد رهگیری پست: <bdi>{{ order.tracking_code }}</bdi></p>
        </PanelCard>

        <PanelCard title="کالاها">
          <ul class="items">
            <li v-for="item in order.items" :key="[item.slug, item.color, item.size].join()"><ProductThumb :image="item.image" :size="76" /><span><b>{{ item.name }}</b><small v-if="describeChoice(item)">{{ describeChoice(item) }}</small></span><span class="quantity">{{ formatNumber(item.quantity) }} × {{ formatNumber(item.unit_price) }}</span><b>{{ formatNumber(item.quantity * item.unit_price) }}</b></li>
          </ul>
          <dl>
            <div><dt>جمع کالاها</dt><dd>{{ formatNumber(order.subtotal) }}</dd></div>
            <div><dt>ارسال</dt><dd>{{ order.shipping_fee ? formatNumber(order.shipping_fee) : 'رایگان' }}</dd></div>
            <div class="total"><dt>مبلغ کل</dt><dd>{{ formatNumber(order.total) }} تومان</dd></div>
          </dl>
        </PanelCard>
      </div>

      <aside>
        <PanelCard title="گیرنده" tone="tint" class="label">
          <address>
            <b>{{ order.full_name }}</b>
            <a :href="`tel:${order.phone}`"><bdi>{{ formatDigits(order.phone) }}</bdi></a>
            <span>{{ address }}</span>
            <span>کد پستی: <bdi>{{ formatDigits(order.postal_code) }}</bdi></span>
          </address>
          <div class="tools">
            <button type="button" @click="copy"><UiIcon name="copy" :size="17" />کپی نشانی</button>
            <button type="button" @click="print"><UiIcon name="printer" :size="17" />چاپ برچسب</button>
          </div>
        </PanelCard>
        <p class="times">ثبت: {{ formatMoment(order.created_at) }}<br><template v-if="order.paid_at">پرداخت: {{ formatMoment(order.paid_at) }}</template></p>
        <button v-if="['pending', 'paid'].includes(order.status)" type="button" class="cancel" :disabled="isBusy" @click="cancel">لغو سفارش</button>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.layout { display: grid; grid-template-columns: minmax(0, 1fr) 330px; gap: 14px; align-items: start; }
.main, aside { display: grid; gap: 14px; }
.code { font-weight: 600; color: var(--muted); }
.steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }
.steps li { padding-top: 8px; border-top: 8px solid var(--ink-2); color: #b5cdd0; }
.steps .done { border-color: var(--accent); color: #fff; }
.steps [aria-current] { font-weight: 700; }
.dead { opacity: 0.45; }
.next { display: flex; align-items: flex-start; gap: 16px; margin-top: 22px; }
.next .field { flex: 1; max-width: 380px; }
.next button { flex: none; min-height: var(--control); padding: 8px 30px; border-radius: var(--round-control); background: var(--accent); color: var(--ink); font-weight: 700; }
.next :deep(p) { color: #b5cdd0; }
.next :deep(input) { color: var(--ink); }
form.next button { margin-top: 32px; }
.next button:hover:enabled { background: #fff; }
.note { margin-top: 22px; color: var(--on-ink); }
.items { display: grid; gap: 10px; }
.items li { display: grid; grid-template-columns: auto minmax(0, 1fr) auto 7em; align-items: center; gap: 16px; padding: 10px 18px 10px 10px; padding-inline: 10px 18px; border-radius: var(--round-s); background: #fff; }
.items small { display: block; font-size: 14px; font-weight: 700; color: var(--accent-ink); }
.items :deep(img) { background: var(--surface); }
.items li > b, dd { text-align: end; }
.quantity { color: var(--muted); font-size: 14px; }
dl { display: grid; gap: 6px; margin-top: 16px; padding-inline: 10px 18px; }
dl div { display: flex; justify-content: space-between; }
dt { color: var(--muted); }
.total { font-size: 18px; font-weight: 700; }
.total dt { color: inherit; }
address { display: grid; gap: 4px; font-style: normal; }
address a { width: max-content; color: var(--brand); }
.tools { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
.tools button { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 4px 16px; border-radius: var(--round-control); background: #fff; font-size: 14px; font-weight: 600; }
.tools button:hover { background: var(--ink); color: #fff; }
.times { font-size: 14px; color: var(--muted); }
.cancel { justify-self: start; min-height: 44px; color: var(--danger); font-weight: 600; }
.cancel:hover { text-decoration: underline; }
@media (max-width: 1000px) { .layout { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 560px) { .next { flex-direction: column; align-items: stretch; } form.next button { margin-top: 0; } .items li { grid-template-columns: auto minmax(0, 1fr); } .quantity { grid-column: 2; } .items li > b { grid-column: 2; text-align: start; } }
/* only the parcel's label goes on paper */
@media print { .main, .times, .cancel, .tools, :deep(header) { display: none !important; } .layout { display: block; } address { font-size: 20px; } }
</style>
