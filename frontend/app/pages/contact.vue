<script setup lang="ts">
const { $shop } = useNuxtApp(), { demo } = useRuntimeConfig().public
const { form, clear } = useDraft('contact', { name: '', phone: '', message: '' }), isSent = ref(false)
const { isBusy, refusal, fields, submit } = useSubmit(() => $shop.contact(form.value))

async function send() {
  if (!await submit()) return
  clear()
  isSent.value = true
}
</script>

<template>
  <div class="page narrow">
    <PageTitle title="تماس با ما" text="سؤالت را بنویس. اگر دربارهٔ سفارش است، کد آن را هم بیاور." />
    <UiNotice v-if="isSent" icon="check" :title="demo ? 'فرم درست پر شد' : 'پیامت رسید'" :text="demo ? 'این نسخهٔ نمایشی است و پیام جایی فرستاده نشد.' : 'با همان شماره‌ای که نوشتی جواب می‌دهیم.'"><UiButton @click="isSent = false">پیام دیگر</UiButton></UiNotice>
    <form v-else novalidate @submit.prevent="send">
      <UiField v-model="form.name" label="نام" autocomplete="name" :error="fields.name" />
      <UiField v-model="form.phone" label="موبایل" type="tel" inputmode="tel" autocomplete="tel" placeholder="۰۹۱۲۳۴۵۶۷۸۹" :error="fields.phone" />
      <UiField v-model="form.message" class="wide" label="پیام" multiline :error="fields.message" />
      <p v-if="refusal" role="alert">{{ refusal }}</p>
      <button type="submit" :disabled="isBusy">فرستادن</button>
    </form>
  </div>
</template>

<style scoped>
.narrow { max-width: 760px; }
form { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.wide, form > p, form > button { grid-column: 1 / -1; }
form > p { color: var(--danger); }
form > button { justify-self: start; min-height: var(--control); padding-inline: 36px; border-radius: var(--round-control); background: var(--ink); color: #fff; font-weight: 600; }
form > button:hover:enabled { background: var(--brand); }
@media (max-width: 520px) { form { grid-template-columns: minmax(0, 1fr); } }
</style>
