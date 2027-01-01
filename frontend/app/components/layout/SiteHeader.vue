<script setup lang="ts">
const PAGES = [
  { to: '/shop', label: 'فروشگاه' }, { to: '/blog', label: 'وبلاگ' }, { to: '/about', label: 'درباره ما' }, { to: '/contact', label: 'تماس با ما' },
]
const cart = useCartStore(), session = useSessionStore(), route = useRoute()
const { data: categories } = useCategories()
const host = useTemplateRef<HTMLElement>('host')
const isListOpen = ref(false)
useDismiss(isListOpen, host)
const account = computed(() => (!session.user ? 'ورود' : session.user.is_staff ? 'پنل مدیریت' : 'حساب من'))
/** The shop's own page is the list without a category; each category is a place of its own. */
const isHere = (path: string, category?: string) => (route.path === path && route.query.category === category ? 'page' : undefined)
</script>

<template>
  <header class="bar">
    <!-- the first in the row stands on the right: what the visitor does, then where they can go, and the name of the shop on the left -->
    <div class="page row">
      <NuxtLink :to="session.home" class="tool account" :aria-label="account"><UiIcon name="user" :size="20" /><span>{{ account }}</span></NuxtLink>
      <button type="button" class="tool" :aria-label="`سبد خرید، ${formatNumber(cart.count)} کالا`" @click="cart.isOpen = true"><UiIcon name="cart" :size="20" /><b v-if="cart.count" :key="cart.count">{{ formatNumber(cart.count) }}</b></button>
      <SearchBox class="find" />
      <nav class="wide" aria-label="منوی اصلی">
        <div ref="host" class="categories">
          <button type="button" class="nav-link" :aria-expanded="isListOpen" @click="isListOpen = !isListOpen">دسته‌ها<UiIcon name="down" :size="14" class="turn" /></button>
          <Transition name="pop">
            <ul v-show="isListOpen" class="list cascade">
              <li v-for="category in categories" :key="category.slug">
                <NuxtLink :to="{ path: '/shop', query: { category: category.slug } }" class="nav-link" :aria-current="isHere('/shop', category.slug)"><UiIcon :name="gearIcon(category)" :size="20" />{{ category.name }}<small>{{ formatNumber(category.product_count) }}</small></NuxtLink>
              </li>
            </ul>
          </Transition>
        </div>
        <NuxtLink v-for="page in PAGES" :key="page.to" :to="page.to" class="nav-link" :aria-current="isHere(page.to)">{{ page.label }}</NuxtLink>
      </nav>
      <BrandLogo class="logo" />
    </div>
  </header>
</template>

<style scoped>
.bar { position: sticky; top: 0; z-index: 20; background: var(--white); border-bottom: 1px solid var(--line); }
.row { position: relative; display: flex; align-items: center; gap: calc(8 * var(--f)); min-height: 64px; }
.tool { position: relative; flex: none; min-width: var(--control); height: var(--control); display: flex; align-items: center; justify-content: center; gap: calc(8 * var(--f)); border-radius: var(--round-control); background: var(--surface); font-weight: 600; font-size: var(--size-m); transition: background-color 0.2s, filter 0.3s; }
.tool:active { filter: brightness(0.86); transition-duration: 0s; }
@media (hover: hover) { .tool:hover { background: var(--tint); } }
.account { padding-inline: calc(16 * var(--f)) calc(20 * var(--f)); }
.tool b { position: absolute; top: -4px; left: -4px; min-width: 19px; height: 19px; padding-inline: 4px; border-radius: var(--round-control); background: var(--accent); color: var(--on-accent); font-size: var(--size-s); line-height: 19px; text-align: center; animation: jump 0.4s var(--ease-pop); }
.find { flex: 0 1 330px; min-width: 0; }
.wide { display: flex; align-items: center; gap: calc(4 * var(--u)); margin-inline: auto calc(16 * var(--u)); }
.wide > .nav-link, .categories > .nav-link { gap: 4px; padding-inline: max(4px, 16 * var(--u)); }
.categories { position: relative; }
.turn { transition: rotate 0.2s; }
[aria-expanded='true'] .turn { rotate: 180deg; }
.list { transform-origin: top right; position: absolute; top: calc(100% + 12px); left: calc(-120 * var(--u)); width: calc(480 * var(--f)); display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 8px; background: var(--white); border: 1px solid var(--line); border-radius: var(--round-l); box-shadow: var(--lift); }
.list .nav-link { min-height: var(--control); }
small { margin-inline-start: auto; font-size: var(--size-s); font-weight: 400; color: var(--muted); }

/* a phone has no room for the names of the pages beside the search, so they stand under it; everything is still there, nothing hides behind a button */
@media (max-width: 800px) {
  .row { flex-wrap: wrap; padding-top: 8px; gap: 0 8px; }
  .find { flex: 1 1 0; }
  .wide { order: 1; flex: 1 0 100%; justify-content: space-between; margin: 0; }
  .categories { position: static; }
  .list { top: 100%; left: 0; width: 100%; }
}
</style>
