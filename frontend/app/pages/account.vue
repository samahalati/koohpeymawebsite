<script setup lang="ts">
const { $shop } = useNuxtApp()
const session = useSessionStore(), toast = useToastStore(), name = ref('')
const { data: orders, status, execute } = useAsyncData('my-orders', () => $shop.myOrders(), { server: false, immediate: false, default: () => [] })
const { isBusy, message, submit } = useSubmit(() => session.rename(name.value))

watch(() => [session.isKnown, session.user] as const, ([isKnown, user]) => {
  if (!isKnown) return
  if (!user) return void navigateTo('/login?next=/account')
  name.value = user.full_name
  void execute()
}, { immediate: import.meta.client })

async function rename() {
  if (await submit()) toast.show('نامت ذخیره شد')
}
async function leave() {
  await session.logout()
  await navigateTo('/')
}
</script>

<template>
  <div class="page">
    <PageTitle title="حساب کاربری" />
    <div v-if="session.user" class="layout">
      <aside>
        <form novalidate @submit.prevent="rename">
          <UiField v-model="name" label="نام و نام خانوادگی" autocomplete="name" :error="message" />
          <button type="submit" :disabled="isBusy || name === session.user.full_name">ذخیرهٔ نام</button>
        </form>
        <p>موبایل: <bdi>{{ session.user.phone }}</bdi></p>
        <nav><NuxtLink v-if="session.user.is_staff" to="/panel">پنل مدیریت</NuxtLink><NuxtLink to="/wishlist">نشان‌شده‌ها</NuxtLink><NuxtLink to="/compare">مقایسه</NuxtLink><button type="button" @click="leave">خروج از حساب</button></nav>
      </aside>
      <section>
        <h2>سفارش‌ها</h2>
        <div v-if="orders.length" class="orders"><OrderCard v-for="order in orders" :key="order.code" :order="order" /></div>
        <p v-else-if="status === 'error'" role="alert">سفارش‌ها بارگذاری نشد. صفحه را تازه کن.</p>
        <UiNotice v-else-if="status === 'success'" title="هنوز سفارشی نداری"><UiButton to="/shop" arrow>رفتن به فروشگاه</UiButton></UiNotice>
      </section>
    </div>
    <p v-else role="status">در حال بررسی حساب…</p>
  </div>
</template>

<style scoped>
.layout { display: grid; grid-template-columns: 320px minmax(0, 1fr); gap: clamp(24px, 4vw, 56px); align-items: start; }
aside { display: grid; gap: 18px; padding: 26px; border-radius: var(--round-l); background: var(--tint); }
form { display: grid; gap: 12px; }
form button { min-height: 46px; border-radius: 99px; background: var(--ink); color: #fff; font-weight: 600; }
nav { display: grid; justify-items: start; }
nav > * { min-height: 44px; display: flex; align-items: center; }
nav > *:hover { color: var(--brand); }
h2 { font-size: 22px; margin-bottom: 14px; }
.orders { display: grid; gap: 16px; }
@media (max-width: 860px) { .layout { grid-template-columns: minmax(0, 1fr); } }
</style>
