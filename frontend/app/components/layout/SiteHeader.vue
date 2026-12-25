<script setup lang="ts">
import { ChevronDown, Menu, ShoppingBag, User, X } from '@lucide/vue'

const PAGES = [
  { to: '/', label: 'صفحه اصلی' }, { to: '/shop', label: 'فروشگاه' }, { to: '/about', label: 'درباره ما' },
  { to: '/contact', label: 'تماس با ما' }, { to: '/blog', label: 'وبلاگ' },
]
const cart = useCartStore(), session = useSessionStore()
const { data: categories } = useCategories()
const host = useTemplateRef<HTMLElement>('host'), menuHost = useTemplateRef<HTMLElement>('menuHost')
const isListOpen = ref(false), isMenuOpen = ref(false)
useDismiss(isListOpen, host)
useDismiss(isMenuOpen, menuHost)
</script>

<template>
  <header ref="menuHost" class="bar">
    <div class="page row">
      <BrandLogo />
      <div class="menu" :class="{ open: isMenuOpen }">
        <div ref="host" class="categories">
          <button type="button" class="opener" :aria-expanded="isListOpen" @click="isListOpen = !isListOpen">
            <UiStar />دسته‌بندی محصولات<ChevronDown :size="18" />
          </button>
          <ul v-show="isListOpen" class="list">
            <li v-for="category in categories" :key="category.slug">
              <NuxtLink :to="{ path: '/shop', query: { category: category.slug } }">
                <img :src="assetUrl(category.image)" alt="" loading="lazy">{{ category.name }}<small>{{ formatNumber(category.product_count) }}</small>
              </NuxtLink>
            </li>
          </ul>
        </div>
        <nav aria-label="صفحه‌ها">
          <NuxtLink v-for="page in PAGES" :key="page.to" :to="page.to">{{ page.label }}</NuxtLink>
        </nav>
      </div>
      <SearchBox class="find" />
      <button type="button" class="round" :aria-label="`سبد خرید، ${formatNumber(cart.count)} کالا`" @click="cart.isOpen = true">
        <ShoppingBag :size="21" /><b v-if="cart.count">{{ formatNumber(cart.count) }}</b>
      </button>
      <NuxtLink :to="session.user ? '/account' : '/login'" class="account" :aria-label="session.user ? 'حساب کاربری' : 'ورود یا ثبت‌نام'">
        <span class="round"><User :size="21" /></span>
        <span class="who"><small>حساب کاربری</small>{{ session.user?.full_name || 'ورود یا ثبت‌نام' }}</span>
      </NuxtLink>
      <button type="button" class="round burger" :aria-expanded="isMenuOpen" aria-label="فهرست" @click="isMenuOpen = !isMenuOpen">
        <X v-if="isMenuOpen" :size="22" /><Menu v-else :size="22" />
      </button>
    </div>
  </header>
</template>

<style scoped>
.bar { position: sticky; top: 0; z-index: 20; background: rgb(255 255 255 / 0.94); backdrop-filter: blur(14px); }
.row { display: flex; align-items: center; gap: clamp(8px, 1vw, 14px); min-height: 84px; }
.menu, nav { display: flex; align-items: center; }
.menu { gap: 6px; margin-inline-start: clamp(4px, 1.6vw, 26px); }
nav a, .opener { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 clamp(7px, 0.8vw, 13px); border-radius: 99px; font-size: 15px; white-space: nowrap; }
nav a:hover, .opener:hover { color: var(--brand); }
nav .router-link-exact-active { font-weight: 700; }
.opener { font-weight: 700; }
.opener > svg { flex: none; }
.opener > svg:first-child { color: var(--accent-deep); font-size: 18px; }
.opener > svg:last-child { transition: transform 0.2s; }
.opener[aria-expanded='true'] > svg:last-child { transform: rotate(180deg); }
.categories { position: relative; }
.list { position: absolute; top: calc(100% + 12px); right: 0; width: 460px; display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 14px; background: #fff; border-radius: var(--round-m); box-shadow: 0 24px 60px -20px rgb(from var(--ink) r g b / 0.4); }
.list a { display: flex; align-items: center; gap: 12px; padding: 8px; border-radius: var(--round-s); font-size: 15px; }
.list a:hover { background: var(--surface); }
.list img { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
small { font-size: 13px; color: var(--muted); }
.list small { margin-inline-start: auto; padding-inline: 8px; }
.find { flex: 1 1 150px; min-width: 0; max-width: 280px; margin-inline-start: auto; }
.round { position: relative; flex: none; width: 46px; height: 46px; display: grid; place-items: center; border-radius: 50%; background: var(--surface); transition: background 0.2s; }
.round:hover, .account:hover .round { background: var(--tint); }
.round b { position: absolute; top: -4px; left: -4px; min-width: 22px; height: 22px; padding-inline: 5px; border-radius: 99px; background: var(--accent); font-size: 13px; line-height: 22px; text-align: center; }
.account { display: flex; align-items: center; gap: 10px; font-size: 14px; font-weight: 600; line-height: 1.6; white-space: nowrap; }
.who small { display: block; font-weight: 400; }
.burger { display: none; }

@media (max-width: 1240px) {
  .burger { display: grid; }
  .menu { display: none; position: absolute; inset: 100% 0 auto; margin: 0; padding: 10px clamp(16px, 4vw, 56px) 24px; background: #fff; box-shadow: 0 30px 40px -30px rgb(from var(--ink) r g b / 0.5); max-height: calc(100dvh - 84px); overflow-y: auto; }
  .menu.open { display: grid; }
  nav { display: grid; }
  .opener, nav a { min-height: 50px; padding: 0; }
  .list { position: static; width: auto; box-shadow: none; padding: 0 0 8px; }
}
@media (max-width: 820px) {
  .row { flex-wrap: wrap; gap: 10px; padding-block: 12px; }
  .find { order: 9; flex: 1 0 100%; max-width: none; }
  .who { display: none; }
  .account { order: 1; }
  .burger { order: 2; }
  .row > .round:not(.burger) { margin-inline-start: auto; }
}
@media (max-width: 480px) { .list { grid-template-columns: 1fr; } }
</style>
