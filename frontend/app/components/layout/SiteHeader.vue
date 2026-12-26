<script setup lang="ts">
const PAGES = [
  { to: '/shop', label: 'فروشگاه' }, { to: '/blog', label: 'وبلاگ' }, { to: '/about', label: 'درباره ما' }, { to: '/contact', label: 'تماس با ما' },
]
const cart = useCartStore(), session = useSessionStore(), route = useRoute()
const { data: categories } = useCategories(), signOut = useSignOut()
const host = useTemplateRef<HTMLElement>('host')
const isListOpen = ref(false), isMenuOpen = ref(false)
useDismiss(isListOpen, host)
const account = computed(() => (!session.user ? 'ورود' : session.user.is_staff ? 'پنل مدیریت' : 'حساب من'))
/** The shop's own page is the list without a category; each category is a place of its own. */
const isHere = (path: string, category?: string) => (route.path === path && route.query.category === category ? 'page' : undefined)
</script>

<template>
  <header class="bar">
    <!-- the first in the row stands on the right: what the visitor does, then where they can go, and the name of the shop on the left -->
    <div class="page row">
      <button type="button" class="tool burger" :aria-expanded="isMenuOpen" aria-label="منو" @click="isMenuOpen = true"><UiIcon name="menu" :size="20" /></button>
      <NuxtLink :to="session.home" class="tool account" :aria-label="account"><UiIcon name="user" :size="20" /><span>{{ account }}</span></NuxtLink>
      <button type="button" class="tool" :aria-label="`سبد خرید، ${formatNumber(cart.count)} کالا`" @click="cart.isOpen = true"><UiIcon name="cart" :size="20" /><b v-if="cart.count">{{ formatNumber(cart.count) }}</b></button>
      <SearchBox class="find" />
      <nav class="wide" aria-label="منوی اصلی">
        <div ref="host" class="categories">
          <button type="button" class="nav-link" :aria-expanded="isListOpen" @click="isListOpen = !isListOpen">دسته‌ها<UiIcon name="down" :size="14" class="turn" /></button>
          <ul v-show="isListOpen" class="list">
            <li v-for="category in categories" :key="category.slug">
              <NuxtLink :to="{ path: '/shop', query: { category: category.slug } }" class="nav-link" :aria-current="isHere('/shop', category.slug)"><UiIcon :name="gearIcon(category.slug)" :size="20" />{{ category.name }}<small>{{ formatNumber(category.product_count) }}</small></NuxtLink>
            </li>
          </ul>
        </div>
        <NuxtLink v-for="page in PAGES" :key="page.to" :to="page.to" class="nav-link" :aria-current="isHere(page.to)">{{ page.label }}</NuxtLink>
      </nav>
      <BrandLogo class="logo" />
    </div>
    <UiMenu v-model:open="isMenuOpen" label="منوی فروشگاه">
      <NuxtLink v-for="page in PAGES" :key="page.to" :to="page.to" class="nav-link" :aria-current="isHere(page.to)">{{ page.label }}</NuxtLink>
      <UiMenuGroup title="دسته‌ها">
        <NuxtLink v-for="category in categories" :key="category.slug" :to="{ path: '/shop', query: { category: category.slug } }" class="nav-link" :aria-current="isHere('/shop', category.slug)"><UiIcon :name="gearIcon(category.slug)" />{{ category.name }}</NuxtLink>
      </UiMenuGroup>
      <template #foot>
        <NuxtLink :to="session.home" class="nav-link"><UiIcon name="user" :size="20" />{{ account }}</NuxtLink>
        <button v-if="session.user" type="button" class="nav-link" @click="signOut"><UiIcon name="exit" :size="20" />خروج از حساب</button>
      </template>
    </UiMenu>
  </header>
</template>

<style scoped>
.bar { position: sticky; top: 0; z-index: 20; background: #fff; }
.row { display: flex; align-items: center; gap: 8px; min-height: 76px; }
.tool { position: relative; flex: none; min-width: var(--control); height: var(--control); display: flex; align-items: center; justify-content: center; gap: 9px; border-radius: var(--round-control); background: var(--surface); font-weight: 700; font-size: var(--size-m); transition: background-color 0.2s, filter 0.3s; }
.tool:active { filter: brightness(0.86); transition-duration: 0s; }
@media (hover: hover) { .tool:hover { background: var(--tint); } }
.account { padding-inline: 16px 20px; }
.tool b { position: absolute; top: -6px; left: -6px; min-width: 22px; height: 22px; padding-inline: 5px; border-radius: var(--round-control); background: var(--accent); font-size: var(--size-s); line-height: 22px; text-align: center; }
.find { flex: 0 1 330px; min-width: 0; }
.wide { display: flex; align-items: center; gap: 4px; margin-inline: auto 18px; }
.categories { position: relative; }
.turn { transition: rotate 0.2s; }
[aria-expanded='true'] .turn { rotate: 180deg; }
.list { position: absolute; top: calc(100% + 12px); left: -120px; width: 480px; display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 10px; background: #fff; border: 1px solid var(--line); border-radius: var(--round-l); box-shadow: var(--lift); }
.list .nav-link { min-height: var(--control); }
small { margin-inline-start: auto; font-size: var(--size-s); font-weight: 400; color: var(--muted); }
.burger { display: none; }

@media (max-width: 1160px) {
  .burger { display: flex; }
  .wide { display: none; }
  .logo { margin-inline-start: auto; }
}
@media (max-width: 720px) {
  .row { flex-wrap: wrap; padding-block: 14px 10px; }
  .find { order: 9; flex: 1 0 100%; }
  .account { padding: 0; }
  .account span { display: none; }
}
@media (max-width: 380px) {
  .row { gap: 6px; }
  .tool { min-width: 44px; }
}
</style>
