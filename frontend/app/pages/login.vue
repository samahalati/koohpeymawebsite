<script setup lang="ts">
const session = useSessionStore(), route = useRoute(), { demo } = useRuntimeConfig().public
const isNew = ref(false), form = ref({ full_name: '', phone: '', password: '' })
const { isBusy, refusal, fields, submit } = useSubmit(async () => {
  const { full_name, ...credentials } = form.value
  await (isNew.value ? session.register({ full_name, ...credentials }) : session.login(credentials))
  // only paths of this site: "//other.site" would leave it
  const next = String(route.query.next ?? '')
  await navigateTo(/^\/(?![/\\])/.test(next) ? next : '/account')
})
</script>

<template>
  <div class="page narrow">
    <PageTitle :title="isNew ? 'ثبت‌نام' : 'ورود'" />
    <div class="switch" role="group" aria-label="ورود یا ثبت‌نام">
      <button type="button" :aria-pressed="!isNew" @click="isNew = false">حساب دارم</button>
      <button type="button" :aria-pressed="isNew" @click="isNew = true">تازه آمده‌ام</button>
    </div>
    <form novalidate @submit.prevent="submit()">
      <UiField v-if="isNew" v-model="form.full_name" label="نام و نام خانوادگی" autocomplete="name" :error="fields.full_name" />
      <UiField v-model="form.phone" label="موبایل" type="tel" inputmode="tel" autocomplete="tel" placeholder="۰۹۱۲۳۴۵۶۷۸۹" :error="fields.phone" />
      <UiField v-model="form.password" label="رمز" type="password" :autocomplete="isNew ? 'new-password' : 'current-password'" :hint="isNew ? 'دست‌کم ۸ نویسه' : undefined" :error="fields.password" />
      <p v-if="demo" class="demo">این نسخهٔ نمایشی است: حساب فقط روی همین مرورگر می‌ماند و رمز بررسی یا ذخیره نمی‌شود. رمز واقعی ننویس.</p>
      <p v-if="refusal" class="error" role="alert">{{ refusal }}</p>
      <button type="submit" :disabled="isBusy">{{ isNew ? 'ساختن حساب' : 'ورود' }}</button>
    </form>
  </div>
</template>

<style scoped>
.narrow { max-width: 480px; }
.switch { display: grid; grid-template-columns: 1fr 1fr; padding: 5px; border-radius: 99px; background: var(--tint); margin-bottom: 24px; }
.switch button { min-height: 46px; border-radius: 99px; }
.switch [aria-pressed='true'] { background: #fff; font-weight: 700; }
form { display: grid; gap: 18px; }
form > button { min-height: 54px; border-radius: 99px; background: var(--ink); color: #fff; font-weight: 700; }
form > button:hover:enabled { background: var(--brand); }
.error { color: var(--danger); }
.demo { padding: 12px 18px; border-radius: var(--round-s); background: var(--accent-tint); font-size: 14px; }
</style>
