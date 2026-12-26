<script setup lang="ts">
import { ExternalLink, LogOut, Menu, X } from '@lucide/vue'

const { $panel } = useNuxtApp(), { demo } = useRuntimeConfig().public
const session = useSessionStore(), route = useRoute()
const isOpen = ref(false)
const main = useTemplateRef<HTMLElement>('main')
const { data: todo } = useAsyncData('panel-todo', async () => (await $panel.dashboard(7)).todo)

const LINKS = [
  { to: '/panel', label: 'امروز' },
  { to: '/panel/orders', label: 'سفارش‌ها', todo: 'to_ship' },
  { to: '/panel/products', label: 'کالاها' },
  { to: '/panel/categories', label: 'دسته‌ها و استوری' },
  { to: '/panel/customers', label: 'مشتری‌ها' },
  { to: '/panel/messages', label: 'پیام‌ها', todo: 'messages' },
  { to: '/panel/reviews', label: 'نظرها' },
  { to: '/panel/articles', label: 'وبلاگ' },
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
        <BrandLogo class="logo" />
        <button type="button" class="opener" :aria-expanded="isOpen" aria-controls="panel-menu" @click="isOpen = !isOpen"><X v-if="isOpen" :size="22" aria-hidden="true" /><Menu v-else :size="22" aria-hidden="true" />{{ here?.label ?? 'فهرست' }}</button>
        <div id="panel-menu" class="menu" :class="{ open: isOpen }">
          <nav aria-label="بخش‌های پنل">
            <NuxtLink v-for="link in LINKS" :key="link.to" :to="link.to" :class="{ here: isHere(link.to) }" :aria-current="isHere(link.to) ? 'page' : undefined">
              {{ link.label }}<span v-if="'todo' in link && todo?.[link.todo]" class="count">{{ formatNumber(todo[link.todo]) }}<span class="visually-hidden"> مورد باز</span></span>
            </NuxtLink>
          </nav>
          <div class="ways-out">
            <NuxtLink to="/"><ExternalLink :size="16" aria-hidden="true" />فروشگاه</NuxtLink>
            <button v-if="session.user && !demo" type="button" :title="session.user.full_name" @click="leave"><LogOut :size="16" aria-hidden="true" />خروج</button>
          </div>
        </div>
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
/* A tool for work: small corners, lower controls and denser text than the shop */
.panel {
  --round-control: 6px; --round-s: 6px; --round-m: 8px; --control: 44px;
  --sheet: min(1360px, 100% - 2 * clamp(16px, 3vw, 40px));
  min-height: 100vh; background: var(--paper); font-size: 15px; line-height: 1.7;
}
.panel :deep(h2) { font: 700 16px/1.6 var(--text); }
main { width: var(--sheet); margin-inline: auto; padding-block: 32px 96px; outline: 0; }
.bar { position: sticky; z-index: 20; top: 0; background: var(--ink); color: #fff; }
.inner { width: var(--sheet); min-height: 60px; margin-inline: auto; display: flex; align-items: stretch; gap: 28px; }
.logo { font-size: 0; }
.logo :deep(svg) { width: 34px; height: 34px; }
.logo :deep(b) { font-size: 16px; }
.menu { flex: 1; display: flex; justify-content: space-between; gap: 16px; }
nav, .ways-out { display: flex; }
.menu a, .menu button { position: relative; display: flex; align-items: center; gap: 7px; padding-inline: 12px; color: #c9dcde; white-space: nowrap; }
.menu a:hover, .menu button:hover, nav .here { color: #fff; }
nav .here { font-weight: 700; }
nav .here::after { content: ''; position: absolute; inset: auto 12px 0; height: 3px; background: var(--accent); }
.count { color: var(--accent); font-weight: 700; }
.menu :focus-visible, .opener:focus-visible { outline-offset: -3px; }
.opener { display: none; }
.demo { padding: 6px 16px; background: var(--surface); color: var(--muted); font-size: 13px; text-align: center; }
.skip { position: fixed; z-index: 50; top: -80px; right: 16px; padding: 12px 22px; background: var(--ink); color: #fff; }
.skip:focus { top: 12px; }
@media (max-width: 1120px) {
  .inner { min-height: 56px; justify-content: space-between; }
  .opener { display: flex; align-items: center; gap: 10px; min-width: 44px; font-weight: 600; }
  .menu { position: absolute; inset: 100% 0 auto; display: none; flex-direction: column; gap: 0; max-height: calc(100dvh - 56px); overflow-y: auto; padding: 4px clamp(16px, 3vw, 40px) 16px; background: var(--ink); border-top: 1px solid var(--ink-2); }
  .menu.open { display: flex; }
  nav { flex-direction: column; }
  .menu a, .menu button { min-height: 48px; padding-inline: 0; font-size: 16px; }
  .count { margin-inline-start: auto; }
  nav .here::after { inset: 12px -16px 12px auto; width: 4px; height: auto; }
  .ways-out { gap: 28px; border-top: 1px solid var(--ink-2); }
  .veil { position: fixed; z-index: 19; inset: 0; background: rgb(from var(--ink) r g b / 0.5); }
  main { padding-top: 22px; }
}
@media print { .bar, .demo, .skip { display: none; } }
</style>
