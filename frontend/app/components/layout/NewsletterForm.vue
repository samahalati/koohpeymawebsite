<script setup lang="ts">
const { $shop } = useNuxtApp()
const toast = useToastStore(), phone = ref('')
const { isBusy, message, submit } = useSubmit(() => $shop.subscribe(phone.value))

async function subscribe() {
  if (!await submit()) return
  phone.value = ''
  toast.show('شماره‌ات ثبت شد')
}
</script>

<template>
  <form novalidate @submit.prevent="subscribe">
    <label for="newsletter">خبرنامهٔ پیامکی</label>
    <div class="field">
      <input id="newsletter" v-model="phone" type="tel" inputmode="tel" placeholder="۰۹۱۲۳۴۵۶۷۸۹" autocomplete="tel" :aria-invalid="!!message" aria-describedby="newsletter-error">
      <button type="submit" :disabled="isBusy">ثبت</button>
    </div>
    <p id="newsletter-error" role="alert">{{ message }}</p>
  </form>
</template>

<style scoped>
label { font-size: var(--size-s); color: var(--on-ink-2); }
.field { display: flex; gap: 8px; margin-top: 8px; }
input { flex: 1; min-width: 0; height: 44px; border: 0; border-radius: var(--round-control); background: var(--ink-2); padding-inline: max(8px, 16 * var(--u)); color: var(--white); text-align: start; }
input::placeholder { color: rgb(from var(--white) r g b / 0.6); }
button { min-width: max(48px, 88 * var(--u)); min-height: 44px; border-radius: var(--round-control); background: var(--white); color: var(--ink); font-weight: 600; }
@media (hover: hover) { button:hover:enabled { background: var(--tint); } }
p { color: var(--accent-tint); font-size: var(--size-s); }
</style>
