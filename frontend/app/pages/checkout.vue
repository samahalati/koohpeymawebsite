<script setup lang="ts">
const { $shop } = useNuxtApp()
const cart = useCartStore(), session = useSessionStore()
const { form, clear } = useDraft('checkout', { full_name: '', phone: '', province: '', city: '', address: '', postal_code: '' })
watch(() => session.user, (user) => {
  if (!user) return
  form.value.full_name ||= user.full_name
  form.value.phone ||= formatDigits(user.phone)
}, { immediate: true })

// a draft typed before the provinces were a list may hold a word the list does not have
watch(() => form.value.province, (province) => {
  if (province && !(PROVINCES as readonly string[]).includes(province)) form.value.province = ''
}, { immediate: true })

const FIELDS = [
  { name: 'full_name', label: 'نام و نام خانوادگی', autocomplete: 'name' },
  { name: 'phone', label: 'موبایل', autocomplete: 'tel', type: 'tel', inputmode: 'tel', placeholder: '۰۹۱۲۳۴۵۶۷۸۹' },
  { name: 'province', label: 'استان', autocomplete: 'address-level1', options: PROVINCES },
  { name: 'city', label: 'شهر', autocomplete: 'address-level2' },
  { name: 'address', label: 'نشانی', autocomplete: 'street-address', class: 'wide' },
  { name: 'postal_code', label: 'کد پستی', autocomplete: 'postal-code', inputmode: 'numeric', hint: '۱۰ رقم' },
] as const
const lines = computed(() => cart.quote?.lines ?? [])

const { isBusy, refusal, fields, submit } = useSubmit(async () => {
  const { payment_url } = await $shop.placeOrder(cart.lines, form.value)
  clear()
  await navigateTo(payment_url)
})
async function order() {
  if (!await submit() && refusal.value) void cart.reprice()
}
</script>

<template>
  <div class="page">
    <PageTitle title="ثبت سفارش" />
    <div v-if="lines.length && cart.quote" class="layout">
      <form novalidate @submit.prevent="order">
        <UiField v-for="{ name, ...field } in FIELDS" :key="name" v-model="form[name]" v-bind="field" :error="fields[name]" />
        <p v-if="refusal" class="error" role="alert">{{ refusal }}</p>
        <UiButton type="submit" :disabled="isBusy" :busy="isBusy" wait="در حال ثبت…">ثبت و رفتن به پرداخت</UiButton>
      </form>
      <aside aria-label="خلاصهٔ سفارش">
        <h2>سفارش تو</h2>
        <ul><li v-for="{ product, quantity, total, color, size } in lines" :key="[product.slug, color, size].join()"><span>{{ product.kind }} {{ product.name }}<small>{{ [describeChoice({ color, size }), `${formatNumber(quantity)} عدد`].filter(Boolean).join('، ') }}</small></span><b>{{ formatNumber(total) }}</b></li></ul>
        <dl>
          <div><dt>ارسال</dt><dd>{{ cart.quote.shipping_fee ? formatNumber(cart.quote.shipping_fee) : 'رایگان' }}</dd></div>
          <div><dt><b>جمع</b></dt><dd><b>{{ formatNumber(cart.quote.total) }} تومان</b></dd></div>
        </dl>
        <p v-if="cart.quote.shipping_fee" class="more">{{ formatNumber(cart.quote.free_from - cart.quote.subtotal) }} تومان دیگر تا ارسال رایگان</p>
        <button type="button" class="edit link" @click="cart.isOpen = true">ویرایش سبد</button>
      </aside>
    </div>
    <UiNotice v-else-if="cart.isKnown && !cart.lines.length" icon="packs" title="سبد خالی است" text="اول کالایی به سبد اضافه کن."><UiButton to="/shop">رفتن به فروشگاه</UiButton></UiNotice>
    <UiNotice v-else-if="cart.failed" icon="warning" title="قیمت‌ها به‌روز نشد" text="اتصال را بررسی کن. سبدت سر جایش است."><UiButton @click="cart.reprice()">دوباره</UiButton></UiNotice>
    <p v-else role="status" class="coming">در حال آوردن سبد…</p>
  </div>
</template>

<style scoped>
.layout { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: clamp(14px, 4vw, 56px); align-items: start; }
form { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, max(150px, 40%)), 1fr)); gap: calc(20 * var(--f)); }
.wide, .error, form button { grid-column: 1 / -1; }
.error { padding: 12px 18px; border-radius: var(--round-s); background: var(--danger-tint); color: var(--danger); }
aside { padding: max(14px, 26 * var(--u)); border-radius: var(--round-l); background: var(--tint); display: grid; gap: 14px; }
h2 { font-size: var(--size-xl); }
li { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 14px; padding-block: 8px; }
small { display: block; font-size: var(--size-s); color: var(--muted); }
dl { display: grid; gap: 4px; }
/* a long sum goes under its name */
dl div { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 10px; }
dd { margin-inline-start: auto; text-align: end; }
.edit { justify-self: start; }
.more { font-size: var(--size-s); color: var(--muted); }
</style>
