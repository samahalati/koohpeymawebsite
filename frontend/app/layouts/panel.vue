<script setup lang="ts">
import type { PanelIconName } from '~/utils/panel-icons'

const { $panel } = useNuxtApp(), { demo } = useRuntimeConfig().public
const session = useSessionStore(), route = useRoute()
const isOpen = ref(false)
const main = useTemplateRef<HTMLElement>('main')
const { data: todo } = useAsyncData('panel-todo', async () => (await $panel.dashboard(7)).todo)

interface Section { to: string, icon: PanelIconName, label: string, todo?: 'to_ship' | 'messages' }
const GROUPS: { title: string, links: Section[] }[] = [
  { title: 'فروش', links: [
    { to: '/panel', icon: 'today', label: 'امروز' },
    { to: '/panel/orders', icon: 'orders', label: 'سفارش‌ها', todo: 'to_ship' },
    { to: '/panel/customers', icon: 'customers', label: 'مشتری‌ها' },
  ] },
  { title: 'فروشگاه', links: [
    { to: '/panel/products', icon: 'goods', label: 'کالاها' },
    { to: '/panel/categories', icon: 'sections', label: 'دسته‌ها' },
    { to: '/panel/articles', icon: 'blog', label: 'وبلاگ' },
  ] },
  { title: 'گفتگو', links: [
    { to: '/panel/messages', icon: 'messages', label: 'پیام‌ها', todo: 'messages' },
    { to: '/panel/reviews', icon: 'reviews', label: 'نظرها' },
  ] },
]
const signOut = useSignOut()
const isHere = (to: string) => (to === '/panel' ? route.path === to : route.path.startsWith(to))
/** What waits for the staff, on a folded part and on the closed menu too. */
const waitingIn = (links: Section[]) => links.reduce((sum, { todo: kind }) => sum + (kind && todo.value ? todo.value[kind] : 0), 0)
const sections = GROUPS.flatMap(({ links }) => links)
const waiting = computed(() => waitingIn(sections))
const here = computed(() => sections.find(({ to }) => isHere(to)))

useHead({ title: () => `${here.value?.label ?? 'پنل'} | پنل سامیت تریل`, meta: [{ name: 'robots', content: 'noindex' }] })
</script>

<template>
  <div class="panel">
    <a href="#main" class="skip" @click.prevent="main?.focus()">رفتن به محتوا</a>
    <header class="edge">
      <button type="button" class="opener" :aria-expanded="isOpen" :aria-label="waiting ? `منوی پنل، ${formatNumber(waiting)} مورد باز` : 'منوی پنل'" @click="isOpen = true"><UiIcon name="grid" :size="22" /><span v-if="waiting" class="count">{{ formatNumber(waiting) }}</span></button>
      <b class="narrow-only">{{ here?.label }}</b>
      <BrandLogo class="narrow-only" />
      <button v-if="session.user" type="button" class="exit" @click="signOut"><PanelIcon name="exit" />خروج</button>
    </header>
    <UiMenu v-model:open="isOpen" label="منوی پنل">
      <UiMenuGroup v-for="{ title, links } in GROUPS" :key="title" :title="title" :waiting="waitingIn(links)">
        <NuxtLink v-for="link in links" :key="link.to" :to="link.to" class="nav-link" :aria-current="isHere(link.to) ? 'page' : undefined">
          <PanelIcon :name="link.icon" :size="24" />{{ link.label }}<span v-if="link.todo && todo?.[link.todo]" class="count">{{ formatNumber(todo[link.todo]) }}<span class="visually-hidden"> مورد باز</span></span>
        </NuxtLink>
      </UiMenuGroup>
      <template #foot>
        <NuxtLink to="/" class="nav-link"><PanelIcon name="shop" />دیدن فروشگاه</NuxtLink>
        <button v-if="session.user" type="button" class="nav-link" @click="signOut"><PanelIcon name="exit" />خروج<small>{{ session.user.full_name }}</small></button>
      </template>
    </UiMenu>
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
  --control: 44px; --size-m: 15px; --bar: 0px; --toast-bottom: 24px;
  display: grid; grid-template-columns: 88px minmax(0, 1fr); min-height: 100vh; background: var(--paper); font-size: var(--size-m); line-height: 1.7;
}
.panel :deep(h2) { font: 700 var(--size-l)/1.6 var(--text); }
.edge { position: sticky; z-index: 20; top: 0; align-self: start; height: 100vh; display: flex; flex-direction: column; justify-content: space-between; align-items: flex-start; padding: 14px 16px; }
.exit { width: 56px; margin-inline-start: -4px; display: grid; justify-items: center; gap: 2px; padding-block: 8px; border-radius: var(--round-l); font-size: var(--size-s); font-weight: 500; }
@media (hover: hover) { .exit:hover { background: var(--surface); } }
.opener { position: relative; flex: none; width: 48px; height: 48px; display: grid; place-items: center; border-radius: var(--round-control); background: var(--brand); color: #fff; }
@media (hover: hover) { .opener:hover { background: var(--brand-deep); } }
.opener .count { position: absolute; top: -6px; left: -6px; }
.narrow-only { display: none; }
small { margin-inline-start: auto; font-size: var(--size-s); font-weight: 400; color: var(--muted); }
main { width: min(1400px, 100% - clamp(14px, 2.2vw, 32px)); margin-inline: 0 auto; padding-block: 18px 80px; outline: 0; }
.demo { padding-top: 12px; font-size: var(--size-s); color: var(--muted); }
.skip { position: fixed; z-index: 50; top: -80px; right: 16px; padding: 12px 22px; background: var(--ink); color: #fff; }
.skip:focus { top: 12px; }
@media (max-width: 1000px) {
  .panel { --bar: 76px; grid-template-columns: minmax(0, 1fr); align-content: start; }
  .edge { flex-direction: row; justify-content: flex-start; align-items: center; gap: 14px; height: 76px; background: var(--paper); }
  .narrow-only { display: inline-flex; }
  .edge .brand { margin-inline-start: auto; }
  .exit { display: none; }
  main { width: calc(100% - 2 * clamp(14px, 2.2vw, 32px)); margin-inline: auto; }
  .demo { padding-inline: clamp(14px, 2.2vw, 32px); }
}
@media print { .edge, .demo, .skip { display: none; } .panel { display: block; } }
</style>
