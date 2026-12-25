<script setup lang="ts">
import type { Order, PaymentOutcome } from '~/types/shop'

const { $shop } = useNuxtApp()
const cart = useCartStore(), code = String(useRoute().params.code), order = shallowRef<Order>()
const { isBusy, message, submit } = useSubmit(async (outcome: PaymentOutcome) => {
  order.value = await $shop.finishPayment(code, outcome)
  if (outcome === 'success') cart.clear()
})
</script>

<template>
  <div class="page narrow">
    <PageTitle :title="order ? (order.status === 'paid' ? 'سفارشت ثبت شد' : 'پرداخت لغو شد') : 'درگاه آزمایشی'" />
    <template v-if="order">
      <p class="note">{{ order.status === 'paid' ? 'کد سفارش را نگه دار. با همین کد و شمارهٔ موبایلت می‌توانی وضعیتش را ببینی.' : 'سبد خریدت دست نخورده است و هر وقت خواستی می‌توانی دوباره سفارش بدهی.' }}</p>
      <OrderCard :order="order" />
      <div class="actions"><UiButton to="/track">پیگیری سفارش</UiButton><UiButton to="/shop" tone="quiet" arrow>برگشت به فروشگاه</UiButton></div>
    </template>
    <div v-else class="gate">
      <p>این پرداخت واقعی نیست و پولی جابه‌جا نمی‌شود. نتیجه را خودت انتخاب کن.</p>
      <p>سفارش <bdi>{{ code }}</bdi></p>
      <p v-if="message" class="error" role="alert">{{ message }}</p>
      <div class="actions">
        <UiButton tone="brand" :disabled="isBusy" @click="submit('success')">پرداخت موفق</UiButton>
        <UiButton tone="white" :disabled="isBusy" @click="submit('cancel')">لغو پرداخت</UiButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.narrow { max-width: 760px; }
.gate { display: grid; gap: 14px; padding: clamp(24px, 4vw, 44px); border-radius: var(--round-l); background: var(--tint); }
bdi { font-weight: 700; letter-spacing: 0.06em; }
.note { margin-bottom: 18px; color: var(--muted); }
.actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 14px; }
.error { color: var(--danger); }
</style>
