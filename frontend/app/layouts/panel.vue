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
  { to: '/panel/categories', icon: 'tag', label: 'دسته‌ها' },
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
      <button type="button" class="opener" :aria-expanded="isOpen" aria-controls="panel-menu" @click="isOpen = !isOpen"><UiIcon :name="isOpen ? 'close' : 'menu'" :size="24" />{{ here?.label ?? 'فهرست' }}</button>
      <BrandLogo />
    </header>
    <div v-if="isOpen" class="veil" @click="isOpen = false" />
    <aside id="panel-menu" aria-label="فهرست پنل" class="side on-dark" :class="{ open: isOpen }">
      <BrandLogo class="logo" />
      <nav aria-label="بخش‌های پنل">
        <NuxtLink v-for="link in LINKS" :key="link.to" :to="link.to" :class="{ here: isHere(link.to) }" :aria-current="isHere(link.to) ? 'page' : undefined">
          <UiIcon :name="link.icon" :size="21" />{{ link.label }}<span v-if="'todo' in link && todo?.[link.todo]" class="count">{{ formatNumber(todo[link.todo]) }}<span class="visually-hidden"> مورد باز</span></span>
        </NuxtLink>
      </nav>
      <div class="foot">
        <NuxtLink to="/"><UiIcon name="shop" :size="21" />دیدن فروشگاه</NuxtLink>
        <button v-if="session.user" type="button" @click="leave"><UiIcon name="exit" :size="21" />خروج</button>
      </div>
    </aside>
    <div class="content">
      <aside v-if="demo" class="demo" aria-label="دربارهٔ این نسخه">نسخهٔ نمایشی: سفارش‌ها و مشتری‌ها نمونه‌اند و تغییر کالاها با تازه کردن صفحه برمی‌گردد.</aside>
      <main id="main" ref="main" tabindex="-1"><slot /></main>
    </div>
    <PanelConfirm />
    <ToastMessage />
  </div>
</template>

<style scoped>
/* A tool for work: the sections stand on the right all day, and the page beside them starts with its own title */
.panel {
  --control: 44px; --bar: 0px; --toast-bottom: 24px; --logo-peak: var(--ink);
  display: grid; grid-template-columns: 228px minmax(0, 1fr); min-height: 100vh; background: linear-gradient(to left, var(--ink) 228px, var(--paper) 0); font-size: 15px; line-height: 1.7;
}
.panel :deep(h2) { font: 700 17px/1.6 var(--text); }
.side { position: sticky; z-index: 21; top: 0; height: 100vh; height: 100dvh; display: flex; flex-direction: column; overflow-y: auto; padding: 18px 12px 14px; background: var(--ink); color: #fff; }
.logo { margin: 0 10px 22px; }
.bar :deep(.logo), .side :deep(svg) { flex: none; }
nav, .foot { display: grid; gap: 2px; }
.foot { margin-top: auto; padding-top: 20px; }
nav a, .foot > * { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 44px; padding-inline: 12px; border-radius: var(--round-control); color: var(--on-ink-2); font-size: 15px; text-align: start; }
nav a:hover, .foot > *:hover { background: var(--ink-2); color: #fff; }
nav .here, nav .here:hover { background: #fff; color: var(--ink); font-weight: 700; }
.count { min-width: 22px; margin-inline-start: auto; padding-inline: 6px; border-radius: 4px; background: var(--accent); color: var(--ink); font-size: 13px; font-weight: 700; line-height: 22px; text-align: center; }
.side :focus-visible, .bar :focus-visible { outline-offset: -3px; }
main { width: min(1320px, 100% - 2 * clamp(14px, 2.2vw, 32px)); margin-inline: auto; padding-block: 22px 80px; outline: 0; }
.demo { padding: 7px clamp(14px, 2.2vw, 32px); border-bottom: 1px solid var(--line); font-size: 13px; color: var(--muted); }
.bar { display: none; }
.skip { position: fixed; z-index: 50; top: -80px; right: 16px; padding: 12px 22px; background: var(--ink); color: #fff; }
.skip:focus { top: 12px; }
@media (max-width: 1000px) {
  .panel { --bar: 60px; background: var(--paper); grid-template-columns: minmax(0, 1fr); align-content: start; }
  .bar { position: sticky; z-index: 20; top: 0; display: flex; align-items: center; justify-content: space-between; height: 60px; padding-inline: 8px 16px; background: var(--ink); color: #fff; }
  .opener { display: flex; align-items: center; gap: 10px; min-height: 46px; padding-inline: 10px; font-weight: 700; }
  .side { position: fixed; inset: 60px 0 0 auto; width: min(280px, 84vw); height: auto; visibility: hidden; transform: translateX(100%); transition: transform 0.2s, visibility 0.2s; }
  .side.open { visibility: visible; transform: none; }
  .side .logo { display: none; }
  nav a, .foot > * { min-height: 50px; font-size: 16px; }
  .veil { position: fixed; z-index: 19; inset: 0; background: rgb(from var(--ink) r g b / 0.5); }
}
@media print { .bar, .side, .demo, .skip { display: none; } .panel { display: block; background: none; } }
</style>
