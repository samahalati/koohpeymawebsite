<script setup lang="ts">
import type { Order } from '~/types/shop'

const { $shop } = useNuxtApp()
const form = ref({ code: '', phone: '' }), order = shallowRef<Order>()
const { isBusy, refusal, fields, submit } = useSubmit(async () => {
  order.value = undefined
  order.value = await $shop.trackOrder(form.value.code, form.value.phone)
})
</script>

<template>
  <div class="page narrow">
    <PageTitle title="پیگیری سفارش" text="کد سفارش و موبایلی را که با آن خرید کردی بنویس." />
    <form novalidate @submit.prevent="submit()">
      <UiField v-model="form.code" label="کد سفارش" :error="fields.code" autocomplete="off" />
      <UiField v-model="form.phone" label="موبایل" type="tel" inputmode="tel" autocomplete="tel" :error="fields.phone" />
      <p v-if="refusal" role="alert">{{ refusal }}</p>
      <button type="submit" :disabled="isBusy">دیدن وضعیت</button>
    </form>
    <OrderCard v-if="order" :order="order" />
  </div>
</template>

<style scoped>
.narrow { max-width: 760px; }
form { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 28px; }
form p, form button { grid-column: 1 / -1; }
form p { color: var(--danger); }
form button { justify-self: start; min-height: var(--control); padding-inline: 32px; border-radius: var(--round-control); background: var(--ink); color: #fff; font-weight: 600; }
form button:hover:enabled { background: var(--brand); }
@media (max-width: 520px) { form { grid-template-columns: minmax(0, 1fr); } }
</style>
