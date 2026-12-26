<script setup lang="ts">
const { $panel } = useNuxtApp(), { demo } = useRuntimeConfig().public
const session = useSessionStore(), route = useRoute()
const isOpen = ref(false)
const main = useTemplateRef<HTMLElement>('main')
const { data: todo } = useAsyncData('panel-todo', async () => (await $panel.dashboard(7)).todo)

const LINKS = [
  { to: '/panel', icon: 'today', label: 'امروز' },
  { to: '/panel/orders', icon: 'orders', label: 'سفارش‌ها', todo: 'to_ship' },
  { to: '/panel/products', icon: 'goods', label: 'کالاها' },
  { to: '/panel/categories', icon: 'sections', label: 'دسته‌ها' },
  { to: '/panel/customers', icon: 'customers', label: 'مشتری‌ها' },
  { to: '/panel/messages', icon: 'messages', label: 'پیام‌ها', todo: 'messages' },
  { to: '/panel/reviews', icon: 'reviews', label: 'نظرها' },
  { to: '/panel/articles', icon: 'blog', label: 'وبلاگ' },
] as const
const isHere = (to: string) => (to === '/panel' ? route.path === to : route.path.startsWith(to))
/** What waits for the staff, on the closed menu too. */
const waiting = computed(() => (todo.value ? todo.value.to_ship + todo.value.messages : 0))
const here = computed(() => LINKS.find(({ to }) => isHere(to)))

useHead({ title: () => `${here.value?.label ?? 'پنل'} | پنل سامیت تریل`, meta: [{ name: 'robots', content: 'noindex' }] })

async function leave() {
  await session.logout()
  await navigateTo('/')
}
</script>

<template>
  <div class="panel">
    <a href="#main" class="skip" @click.prevent="main?.focus()">رفتن به محتوا</a>
    <header class="edge">
      <button type="button" class="square opener" :aria-expanded="isOpen" :aria-label="waiting ? `منوی پنل، ${formatNumber(waiting)} مورد باز` : 'منوی پنل'" @click="isOpen = true"><UiIcon name="menu" :size="26" /><span v-if="waiting" class="count">{{ formatNumber(waiting) }}</span></button>
      <b class="narrow-only">{{ here?.label }}</b>
      <BrandLogo class="narrow-only" />
    </header>
    <UiDrawer v-slot="{ close }" v-model:open="isOpen" side="right" label="منوی پنل">
      <div class="top"><button type="button" class="square" aria-label="بستن منو" @click="close"><UiIcon name="close" :size="26" /></button><BrandLogo /></div>
      <nav aria-label="بخش‌های پنل">
        <NuxtLink v-for="link in LINKS" :key="link.to" :to="link.to" :class="{ here: isHere(link.to) }" :aria-current="isHere(link.to) ? 'page' : undefined">
          <PanelIcon :name="link.icon" />{{ link.label }}<span v-if="'todo' in link && todo?.[link.todo]" class="count">{{ formatNumber(todo[link.todo]) }}<span class="visually-hidden"> مورد باز</span></span>
        </NuxtLink>
      </nav>
      <div class="foot">
        <NuxtLink to="/"><PanelIcon name="shop" />دیدن فروشگاه</NuxtLink>
        <button v-if="session.user" type="button" @click="leave"><PanelIcon name="exit" />خروج</button>
      </div>
    </UiDrawer>
    <div class="content">
      <aside v-if="demo" class="demo" aria-label="دربارهٔ این نسخه">نسخهٔ نمایشی: سفارش‌ها و مشتری‌ها نمونه‌اند و تغییر کالاها با تازه کردن صفحه برمی‌گردد.</aside>
      <main id="main" ref="main" tabindex="-1"><slot /></main>
    </div>
    <PanelConfirm />
    <ToastMessage />
  </div>
</template>

<style scoped>
/* The page has the whole width. The menu waits behind one button in the far right corner and slides in from that side */
.panel {
  --control: 44px; --bar: 0px; --edge: 14px; --toast-bottom: 24px;
  display: grid; grid-template-columns: 88px minmax(0, 1fr); min-height: 100vh; background: var(--paper); font-size: 15px; line-height: 1.7;
}
.panel :deep(h2) { font: 700 17px/1.6 var(--text); }
.edge { position: sticky; z-index: 20; top: 0; align-self: start; padding: var(--edge); }
.square { position: relative; flex: none; width: 52px; height: 52px; display: grid; place-items: center; border-radius: var(--round-control); background: var(--ink); color: #fff; }
.square:hover { background: var(--brand); }
.opener .count { position: absolute; top: -6px; left: -6px; }
.narrow-only { display: none; }
/* the cross lies exactly where the button was, so one spot opens and closes the menu */
.top { display: flex; align-items: center; justify-content: space-between; padding: var(--edge); }
nav, .foot { display: grid; gap: 4px; padding: 6px var(--edge); }
nav { overflow-y: auto; }
.foot { margin-top: auto; padding-block: 12px var(--edge); border-top: 1px solid var(--line); }
nav a, .foot > * { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 52px; padding-inline: 13px; border-radius: var(--round-control); font-size: 16px; text-align: start; }
nav a:hover, .foot > *:hover { background: var(--tint); }
nav .here, nav .here:hover { background: var(--ink); color: #fff; font-weight: 700; }
.count { min-width: 22px; padding-inline: 6px; border-radius: 4px; background: var(--accent); color: var(--ink); font-size: 13px; font-weight: 700; line-height: 22px; text-align: center; }
nav .count { margin-inline-start: auto; }
nav :focus-visible { outline-offset: -3px; }
main { width: min(1400px, 100% - clamp(14px, 2.2vw, 32px)); margin-inline: 0 auto; padding-block: 22px 80px; outline: 0; }
.demo { padding: 7px 0; border-bottom: 1px solid var(--line); font-size: 13px; color: var(--muted); }
.skip { position: fixed; z-index: 50; top: -80px; right: 16px; padding: 12px 22px; background: var(--ink); color: #fff; }
.skip:focus { top: 12px; }
@media (max-width: 1000px) {
  .panel { --bar: 64px; --edge: 8px; grid-template-columns: minmax(0, 1fr); align-content: start; }
  .edge { display: flex; align-items: center; gap: 14px; height: 64px; padding-block: 0; border-bottom: 1px solid var(--line); background: var(--paper); }
  .edge, .top { padding-inline: var(--edge) 16px; }
  .square { width: 48px; height: 48px; }
  .narrow-only { display: inline-flex; }
  .edge .narrow-only:last-child { margin-inline-start: auto; }
  main { width: calc(100% - 2 * clamp(14px, 2.2vw, 32px)); margin-inline: auto; }
  .demo { padding-inline: clamp(14px, 2.2vw, 32px); }
}
@media print { .edge, .demo, .skip { display: none; } .panel { display: block; } }
</style>
