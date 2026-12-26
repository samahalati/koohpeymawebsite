<script setup lang="ts">
const PAGES = [
  { to: '/shop', label: 'فروشگاه' }, { to: '/blog', label: 'وبلاگ' }, { to: '/about', label: 'درباره ما' }, { to: '/contact', label: 'تماس با ما' },
]
const cart = useCartStore(), session = useSessionStore()
const { data: categories } = useCategories()
const host = useTemplateRef<HTMLElement>('host')
const isListOpen = ref(false), isMenuOpen = ref(false)
useDismiss(isListOpen, host)
const account = computed(() => (!session.user ? 'ورود' : session.user.is_staff ? 'پنل مدیریت' : 'حساب من'))
</script>

<template>
  <header class="bar">
    <!-- the first in the row stands on the right: what the visitor does, then where they can go, and the name of the shop on the left -->
    <div class="page row">
      <button type="button" class="tool burger" :aria-expanded="isMenuOpen" aria-label="منو" @click="isMenuOpen = true"><UiIcon name="menu" :size="25" /></button>
      <NuxtLink :to="session.home" class="tool account" :aria-label="account"><UiIcon name="user" :size="25" /><span>{{ account }}</span></NuxtLink>
      <button type="button" class="tool" :aria-label="`سبد خرید، ${formatNumber(cart.count)} کالا`" @click="cart.isOpen = true"><UiIcon name="cart" :size="25" /><b v-if="cart.count">{{ formatNumber(cart.count) }}</b></button>
      <SearchBox class="find" />
      <div class="menu">
        <div ref="host" class="categories">
          <button type="button" class="opener" :aria-expanded="isListOpen" @click="isListOpen = !isListOpen">دسته‌ها<UiIcon name="down" :size="15" /></button>
          <ul v-show="isListOpen" class="list">
            <li v-for="category in categories" :key="category.slug">
              <NuxtLink :to="{ path: '/shop', query: { category: category.slug } }"><UiIcon :name="gearIcon(category.slug)" :size="30" />{{ category.name }}<small>{{ formatNumber(category.product_count) }}</small></NuxtLink>
            </li>
          </ul>
        </div>
        <nav aria-label="صفحه‌ها">
          <NuxtLink v-for="page in PAGES" :key="page.to" :to="page.to">{{ page.label }}</NuxtLink>
        </nav>
      </div>
      <BrandLogo class="logo" />
    </div>
    <UiDrawer v-slot="{ close }" v-model:open="isMenuOpen" side="right" label="منو">
      <div class="top"><button type="button" class="tool" aria-label="بستن منو" @click="close"><UiIcon name="close" :size="25" /></button></div>
      <nav class="tall" aria-label="منو">
        <NuxtLink v-for="page in PAGES" :key="page.to" :to="page.to">{{ page.label }}</NuxtLink>
        <h2>دسته‌ها</h2>
        <ul>
          <li v-for="category in categories" :key="category.slug">
            <NuxtLink :to="{ path: '/shop', query: { category: category.slug } }"><UiIcon :name="gearIcon(category.slug)" :size="28" />{{ category.name }}</NuxtLink>
          </li>
        </ul>
      </nav>
    </UiDrawer>
  </header>
</template>

<style scoped>
.bar { position: sticky; top: 0; z-index: 20; background: #fff; border-bottom: 1px solid var(--line); }
.row { display: flex; align-items: center; gap: 8px; min-height: 76px; }
.tool { position: relative; flex: none; min-width: 48px; height: 48px; display: flex; align-items: center; justify-content: center; gap: 9px; border-radius: var(--round-control); background: var(--surface); font-weight: 700; font-size: 15px; }
.tool:hover { background: var(--tint); }
.account { padding-inline: 14px 16px; }
.tool b { position: absolute; top: -6px; left: -6px; min-width: 22px; height: 22px; padding-inline: 5px; border-radius: 4px; background: var(--accent); font-size: 13px; line-height: 22px; text-align: center; }
.find { flex: 0 1 330px; min-width: 0; }
.menu, nav { display: flex; align-items: center; }
.menu { margin-inline: auto 14px; }
nav a, .opener { display: inline-flex; align-items: center; gap: 7px; min-height: 48px; padding: 0 clamp(8px, 0.9vw, 14px); font-size: 15px; white-space: nowrap; }
nav a:hover, .opener:hover { color: var(--brand); }
nav > .router-link-exact-active { font-weight: 700; text-decoration: underline; text-decoration-color: var(--accent); text-decoration-thickness: 3px; text-underline-offset: 9px; }
.opener { font-weight: 700; }
.categories { position: relative; }
.list { position: absolute; top: calc(100% + 14px); left: -120px; width: 520px; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 12px; background: #fff; border: 1px solid var(--line); border-radius: var(--round-m); box-shadow: var(--lift); }
.list a { display: flex; align-items: center; gap: 14px; padding: 10px 12px; border-radius: var(--round-s); font-weight: 600; }
.list a:hover { background: var(--surface); }
small { margin-inline-start: auto; font-size: 14px; font-weight: 400; color: var(--muted); }
.burger { display: none; }
/* the cross lies where the button was, so one spot opens and closes the menu */
.top { padding: 14px clamp(16px, 4vw, 56px) 6px; }
.tall { display: grid; align-content: start; overflow-y: auto; padding: 0 clamp(16px, 4vw, 56px) 28px; }
.tall a { gap: 14px; min-height: 50px; padding: 0; font-size: 17px; }
.tall h2 { margin-block: 14px 4px; padding-top: 18px; border-top: 1px solid var(--line); font: 400 14px/1.6 var(--text); color: var(--muted); }

@media (max-width: 1160px) {
  .burger { display: flex; }
  .menu { display: none; }
  .logo { margin-inline-start: auto; }
}
@media (max-width: 720px) {
  .row { flex-wrap: wrap; padding-block: 10px; }
  .find { order: 9; flex: 1 0 100%; }
  .account { padding: 0; }
  .account span { display: none; }
}
</style>
