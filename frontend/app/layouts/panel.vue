<script setup lang="ts">
const { $panel } = useNuxtApp(), { demo } = useRuntimeConfig().public
const session = useSessionStore(), route = useRoute()
const isOpen = ref(false)
const main = useTemplateRef<HTMLElement>('main')
const { data: todo } = useAsyncData('panel-todo', async () => (await $panel.dashboard(7)).todo)

const LINKS = [
  { to: '/panel', icon: 'grid', label: 'امروز' },
  { to: '/panel/orders', icon: 'orders', label: 'سفارش‌ها', todo: 'to_ship' },
  { to: '/panel/products', icon: 'packs', label: 'کالاها' },
  { to: '/panel/categories', icon: 'sale', label: 'دسته‌ها' },
  { to: '/panel/customers', icon: 'people', label: 'مشتری‌ها' },
  { to: '/panel/messages', icon: 'message', label: 'پیام‌ها', todo: 'messages' },
  { to: '/panel/reviews', icon: 'star', label: 'نظرها' },
  { to: '/panel/articles', icon: 'book', label: 'وبلاگ' },
] as const
const isHere = (to: string) => (to === '/panel' ? route.path === to : route.path.startsWith(to))
const here = computed(() => LINKS.find(({ to }) => isHere(to)))

watch(() => route.path, () => { isOpen.value = false })
useHead({ title: () => `${here.value?.label ?? 'پنل'} | پنل سامیت تریل`, meta: [{ name: 'robots', content: 'noindex' }] })

async function leave() {
  await session.logout()
  await navigateTo('/')
}
</script>

<template>
  <div class="panel" @keydown.esc="isOpen = false">
    <a href="#main" class="skip" @click.prevent="main?.focus()">رفتن به محتوا</a>
    <header class="bar on-dark">
      <div class="inner">
        <NuxtLink to="/" class="tool"><UiIcon name="shop" :size="23" /><span>فروشگاه</span></NuxtLink>
        <button v-if="session.user" type="button" class="tool" :title="session.user.full_name" @click="leave"><UiIcon name="exit" :size="23" /><span>خروج</span></button>
        <nav id="panel-menu" aria-label="بخش‌های پنل" :class="{ open: isOpen }">
          <NuxtLink v-for="link in LINKS" :key="link.to" :to="link.to" :class="{ here: isHere(link.to) }" :aria-current="isHere(link.to) ? 'page' : undefined">
            <UiIcon :name="link.icon" :size="22" />{{ link.label }}<span v-if="'todo' in link && todo?.[link.todo]" class="count">{{ formatNumber(todo[link.todo]) }}<span class="visually-hidden"> مورد باز</span></span>
          </NuxtLink>
        </nav>
        <button type="button" class="opener" :aria-expanded="isOpen" aria-controls="panel-menu" @click="isOpen = !isOpen">{{ here?.label ?? 'فهرست' }}<UiIcon :name="isOpen ? 'close' : 'menu'" :size="24" /></button>
        <BrandLogo class="logo" />
      </div>
    </header>
    <div v-if="isOpen" class="veil" @click="isOpen = false" />
    <aside v-if="demo" class="demo" aria-label="دربارهٔ این نسخه">نسخهٔ نمایشی: سفارش‌ها و مشتری‌ها نمونه‌اند و تغییر کالاها با تازه کردن صفحه برمی‌گردد.</aside>
    <main id="main" ref="main" tabindex="-1"><slot /></main>
    <PanelConfirm />
    <ToastMessage />
  </div>
</template>

<style scoped>
/* A tool for work: blocks of flat colour, smaller corners, lower controls and denser text than the shop */
.panel {
  --round-control: 9px; --round-s: 9px; --round-m: 18px; --control: 44px;
  --sheet: min(1400px, 100% - 2 * clamp(14px, 2.4vw, 32px));
  min-height: 100vh; background: var(--paper); font-size: 15px; line-height: 1.7;
}
.panel :deep(h2) { font: 700 18px/1.6 var(--text); }
main { width: var(--sheet); margin-inline: auto; padding-block: 24px 96px; outline: 0; }
.bar { position: sticky; z-index: 20; top: 0; background: var(--ink); color: #fff; }
.inner { width: var(--sheet); min-height: 68px; margin-inline: auto; display: flex; align-items: center; gap: 4px; }
.logo { --logo-peak: var(--ink); margin-inline-start: 12px; }
.logo :deep(svg) { width: 36px; height: 36px; }
.logo :deep(b) { font-size: 16px; }
.tool, .opener, nav a { display: flex; align-items: center; gap: 8px; min-height: 46px; padding-inline: 11px; border-radius: 10px; color: #dbe8e9; font-size: 14px; white-space: nowrap; }
.tool:hover, .opener:hover, nav a:hover { background: var(--ink-2); color: #fff; }
.tool span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
nav { display: flex; gap: 2px; margin-inline: auto; }
nav .here, nav .here:hover { background: #fff; color: var(--ink); font-weight: 700; }
.count { min-width: 21px; padding-inline: 5px; border-radius: 6px; background: var(--accent); color: var(--ink); font-size: 13px; font-weight: 700; line-height: 21px; text-align: center; }
.bar :focus-visible { outline-offset: -3px; }
.opener { display: none; margin-inline-start: auto; font-weight: 700; }
.demo { padding: 6px 16px; background: var(--accent-tint); font-size: 13px; text-align: center; }
.skip { position: fixed; z-index: 50; top: -80px; right: 16px; padding: 12px 22px; background: var(--ink); color: #fff; }
.skip:focus { top: 12px; }
@media (max-width: 1240px) {
  .opener { display: flex; }
  nav { position: absolute; inset: 100% 0 auto; display: none; grid-template-columns: repeat(4, 1fr); gap: 8px; max-height: calc(100dvh - 68px); overflow-y: auto; padding: 10px clamp(14px, 2.4vw, 32px) 18px; background: var(--ink); }
  nav.open { display: grid; }
  nav a { flex-direction: column; justify-content: center; position: relative; min-height: 88px; background: var(--ink-2); font-size: 15px; }
  .count { position: absolute; top: 8px; left: 8px; }
  .veil { position: fixed; z-index: 19; inset: 0; background: rgb(from var(--ink) r g b / 0.5); }
}
@media (max-width: 640px) { nav { grid-template-columns: 1fr 1fr; } .logo :deep(b) { display: none; } }
@media print { .bar, .demo, .skip { display: none; } }
</style>
