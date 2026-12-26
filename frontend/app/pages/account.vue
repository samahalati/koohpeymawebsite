<script setup lang="ts">
import type { Order } from '~/types/shop'

const { $shop } = useNuxtApp()
const session = useSessionStore(), saved = useSavedStore(), toast = useToastStore(), signOut = useSignOut(), name = ref('')
const { data: orders, status, execute } = useAsyncData('my-orders', () => $shop.myOrders(), { server: false, immediate: false, default: () => [] })
const { data: wishes } = useListedProducts('account-saved', () => saved.slugs.slice(-4), async slugs => (await $shop.products({ slugs: slugs.join(), page_size: 4 })).results)
const { isBusy, message, submit } = useSubmit(() => session.rename(name.value))

watch(() => [session.isKnown, session.user] as const, ([isKnown, user]) => {
  if (!isKnown) return
  if (!user) return void navigateTo('/login?next=/account')
  // staff have the panel instead
  if (user.is_staff) return void navigateTo('/panel', { replace: true })
  name.value = user.full_name
  void execute()
}, { immediate: import.meta.client })

/** The order to look at first: one that is on its way or waits for its money, or else the last one that arrived. */
const current = computed(() => orders.value.find(({ status }) => ['pending', 'paid', 'shipped'].includes(status)) ?? orders.value.find(({ status }) => status === 'delivered'))
/** A few of the others are enough to begin with; the rest come on demand. */
const FEW = 3, isAll = ref(false)
const rest = computed(() => orders.value.filter(order => order !== current.value))
const listed = computed(() => (isAll.value ? rest.value : rest.value.slice(0, FEW)))
const SAYS: Record<Order['status'], string> = {
  pending: 'این سفارش منتظر پرداخت است', paid: 'داریم بسته‌ات را آماده می‌کنیم', shipped: 'بسته‌ات در راه است', delivered: 'آخرین بسته‌ات رسیده', cancelled: '',
}
const STEPS = [['paid', 'پرداخت شد'], ['shipped', 'فرستاده شد'], ['delivered', 'به دستت رسید']] as const
/** What arrived last, each thing once. */
const gear = computed(() => [...new Map(orders.value.filter(({ status }) => status === 'delivered').flatMap(({ items, created_at }) => items.map(item => ({ ...item, created_at }))).toReversed().map(item => [item.slug, item])).values()].toReversed().slice(0, 6))

async function rename() {
  if (await submit()) toast.show('نامت ذخیره شد')
}
</script>

<template>
  <div class="page account">
    <p v-if="!session.user || session.user.is_staff" role="status">در حال بررسی حساب…</p>
    <template v-else>
      <header class="who">
        <div><h1>{{ session.user.full_name }}</h1><p><bdi>{{ formatDigits(session.user.phone) }}</bdi></p></div>
        <UiButton tone="soft" @click="signOut"><UiIcon name="exit" :size="22" />خروج از حساب</UiButton>
      </header>
      <div class="desk">
        <section v-if="current" class="block now" aria-label="سفارش جاری">
          <h2>{{ SAYS[current.status] }}</h2>
          <OrderSteps v-if="current.status !== 'pending'" :labels="STEPS.map(([, label]) => label)" :reached="STEPS.findIndex(([each]) => each === current!.status)" />
          <div class="inside">
            <ul><li v-for="item in current.items" :key="[item.slug, item.color, item.size].join()"><ProductThumb :image="item.image" :size="56" /><span>{{ item.name }}<small v-if="describeChoice(item)">{{ describeChoice(item) }}</small></span></li></ul>
            <dl>
              <div><dt>سفارش</dt><dd><bdi>{{ formatDigits(current.code) }}</bdi></dd></div>
              <div v-if="current.tracking_code"><dt>کد رهگیری پست</dt><dd><bdi>{{ formatDigits(current.tracking_code) }}</bdi></dd></div>
              <div><dt>مبلغ</dt><dd>{{ formatNumber(current.total) }} تومان</dd></div>
            </dl>
          </div>
          <UiButton v-if="current.status === 'pending'" :to="`/pay/${current.code}`">پرداخت</UiButton>
        </section>
        <section v-else-if="status !== 'pending'" class="block now empty">
          <UiIcon name="packs" :size="40" />
          <h2>{{ status === 'error' ? 'سفارش‌ها بارگذاری نشد' : 'هنوز سفارشی نداری' }}</h2>
          <UiButton v-if="status === 'error'" @click="execute()">دوباره</UiButton><UiButton v-else to="/shop">دیدن کالاها</UiButton>
        </section>
        <p v-else class="block now" role="status">در حال آوردن سفارش‌ها…</p>

        <section class="block wishes">
          <header><h2>نشان‌شده‌ها</h2><NuxtLink v-if="saved.slugs.length" class="link" to="/wishlist">هر {{ formatNumber(saved.slugs.length) }} کالا</NuxtLink></header>
          <ul v-if="wishes.length"><li v-for="product in wishes" :key="product.slug"><NuxtLink :to="`/product/${product.slug}`"><ProductThumb :image="product.images[0]?.url" :size="110" /><b>{{ product.name }}</b>{{ formatNumber(product.final_price) }}</NuxtLink></li></ul>
          <p v-else>روی قلب هر کالا بزن تا اینجا جمع شود.</p>
        </section>

        <section v-if="gear.length" class="block gear">
          <h2>آخرین خریدها</h2>
          <ul>
            <li v-for="item in gear" :key="item.slug">
              <NuxtLink :to="`/product/${item.slug}`"><img v-if="item.image" :src="assetUrl(item.image)" alt="" loading="lazy"><b>{{ item.name }}</b></NuxtLink>
              <span>خرید {{ formatDate(item.created_at) }}</span>
              <NuxtLink :to="{ path: `/product/${item.slug}`, hash: '#reviews' }" class="review link">نظر بده</NuxtLink>
            </li>
          </ul>
        </section>
      </div>

      <section v-if="rest.length" class="rest">
        <h2>سفارش‌های قبلی</h2>
        <div class="tiles"><OrderCard v-for="order in listed" :key="order.code" :order="order" /></div>
        <UiButton v-if="rest.length > FEW && !isAll" tone="soft" @click="isAll = true">همهٔ {{ formatNumber(rest.length) }} سفارش</UiButton>
      </section>

      <section class="block me" aria-label="مشخصات من">
        <form novalidate @submit.prevent="rename">
          <UiField v-model="name" label="نام و نام خانوادگی" autocomplete="name" :error="message" />
          <UiButton type="submit" :disabled="isBusy || name === session.user.full_name">ذخیرهٔ نام</UiButton>
        </form>
      </section>
    </template>
  </div>
</template>

<style scoped>
.account { padding-top: 20px; }
.who { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px; margin-bottom: 16px; }
h1 { font-size: var(--size-title); }
.who p { color: var(--muted); }
.desk { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: max(8px, 14 * var(--u)); }
.block { min-width: 0; padding: max(12px, 18 * var(--u)); border-radius: var(--round-l); }
.block > h2, .wishes header { margin-bottom: 10px; }
h2 { font-size: var(--size-l); }
.now { grid-column: span 8; border: 1px solid var(--line); }
.inside { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 14px 28px; margin-top: 18px; }
.inside ul { display: flex; flex-wrap: wrap; gap: 14px 24px; }
.inside li { display: flex; align-items: center; gap: 12px; max-width: 230px; line-height: 1.6; }
small { display: block; color: var(--muted); font-size: var(--size-s); }
dl { display: grid; gap: 2px; }
dl div { display: flex; gap: 10px; }
dt { color: var(--muted); }
dd { font-weight: 700; }
.now > .button { margin-top: 20px; }
.empty { display: grid; justify-items: start; align-content: center; gap: 8px; }
.wishes { grid-column: span 4; background: var(--surface); }
.wishes header { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; }
.wishes ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(76px, 1fr)); gap: calc(14 * var(--f)); }
.wishes li a { display: grid; font-size: var(--size-s); }
.wishes :deep(img) { width: 100% !important; height: max(72px, 96 * var(--u)) !important; padding: calc(10 * var(--u)); margin-bottom: 8px; }
.wishes b { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gear { grid-column: 1 / -1; background: var(--surface); }
.gear ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(max(92px, 136 * var(--u)), 1fr)); gap: calc(18 * var(--f)) calc(14 * var(--f)); }
.gear li { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; font-size: var(--size-s); }
.gear img { width: 100%; height: max(84px, 110 * var(--u)); margin-bottom: 8px; padding: calc(12 * var(--f)); border-radius: var(--round-s); background: #fff; object-fit: contain; }
.gear b { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.gear span { color: var(--muted); }
.review { justify-self: start; }
.me { display: flex; flex-wrap: wrap; align-items: end; gap: 14px 40px; margin-top: 28px; background: var(--surface); }
form { flex: 0 1 460px; display: flex; flex-wrap: wrap; align-items: end; gap: 12px; }
form > .field { flex: 1 1 220px; }
.rest > .button { margin-top: 16px; }
.rest { margin-top: 28px; }
.rest > .tiles { --most: 3; --least: 260px; margin-top: 10px; }
</style>
