<script setup lang="ts">
import { DEMO_ACCOUNTS } from '~/services/demo-store'

const session = useSessionStore(), route = useRoute(), { demo } = useRuntimeConfig().public
const isNew = ref(false), form = ref({ full_name: '', phone: '', password: '' })
const { isBusy, refusal, fields, submit } = useSubmit(async () => {
  const { full_name, ...credentials } = form.value
  await (isNew.value ? session.register({ full_name, ...credentials }) : session.login(credentials))
  // only paths of this site: "//other.site" would leave it
  const next = String(route.query.next ?? '')
  await navigateTo(/^\/(?![/\\])/.test(next) && next !== '/account' ? next : session.home)
})
/** The preview has no passwords; anyone may look at it from either side. */
function enterAs(account: keyof typeof DEMO_ACCOUNTS) {
  isNew.value = false
  form.value = { full_name: '', phone: DEMO_ACCOUNTS[account].phone, password: 'demo' }
  void submit()
}
</script>

<template>
  <div class="page narrow">
    <PageTitle :title="isNew ? 'ثبت‌نام' : 'ورود'" />
    <div v-if="demo" class="demo-doors">
      <button type="button" @click="enterAs('customer')"><UiIcon name="user" :size="30" /><b>مشتری</b>سفارش‌ها و وسایل خودش</button>
      <button type="button" class="staff" @click="enterAs('staff')"><UiIcon name="shop" :size="30" /><b>مدیر فروشگاه</b>پنل مدیریت</button>
    </div>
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
.demo-doors { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 28px; }
.demo-doors button { display: grid; justify-items: start; gap: 2px; padding: 20px; border-radius: var(--round-m); background: var(--tint); text-align: start; font-size: 14px; }
.demo-doors b { margin-top: 8px; font-size: 18px; }
.demo-doors .staff { background: var(--ink); color: #fff; }
.demo-doors button:hover { background: var(--brand); color: #fff; }
.narrow { max-width: 480px; }
.switch { display: grid; grid-template-columns: 1fr 1fr; padding: 5px; border-radius: var(--round-control); background: var(--tint); margin-bottom: 24px; }
.switch button { min-height: 46px; border-radius: var(--round-control); }
.switch [aria-pressed='true'] { background: #fff; font-weight: 700; }
form { display: grid; gap: 18px; }
form > button { min-height: 54px; border-radius: var(--round-control); background: var(--ink); color: #fff; font-weight: 700; }
form > button:hover:enabled { background: var(--brand); }
.error { color: var(--danger); }
.demo { padding: 12px 18px; border-radius: var(--round-s); background: var(--accent-tint); font-size: 14px; }
</style>
