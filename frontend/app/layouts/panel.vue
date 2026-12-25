<script setup lang="ts">
import { ExternalLink, LayoutDashboard, LogOut, Menu, MessageSquare, Newspaper, Package, Shapes, ShoppingBag, Star, Users, X } from '@lucide/vue'

const { $panel } = useNuxtApp(), { demo } = useRuntimeConfig().public
const session = useSessionStore(), route = useRoute()
const isOpen = ref(false)
const main = useTemplateRef<HTMLElement>('main')
const { data: todo } = useAsyncData('panel-todo', async () => (await $panel.dashboard(7)).todo)

const LINKS = [
  { to: '/panel', label: 'داشبورد', icon: LayoutDashboard },
  { to: '/panel/orders', label: 'سفارش‌ها', icon: ShoppingBag, todo: 'to_ship' },
  { to: '/panel/products', label: 'کالاها', icon: Package },
  { to: '/panel/categories', label: 'دسته‌ها و استوری', icon: Shapes },
  { to: '/panel/customers', label: 'مشتری‌ها', icon: Users },
  { to: '/panel/messages', label: 'پیام‌ها', icon: MessageSquare, todo: 'messages' },
  { to: '/panel/reviews', label: 'نظرها', icon: Star },
  { to: '/panel/articles', label: 'وبلاگ', icon: Newspaper },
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
      <button type="button" :aria-expanded="isOpen" aria-controls="panel-menu" aria-label="فهرست پنل" @click="isOpen = !isOpen"><X v-if="isOpen" :size="24" /><Menu v-else :size="24" /></button>
      <b>{{ here?.label }}</b>
    </header>
    <div id="panel-menu" class="side on-dark" :class="{ open: isOpen }">
      <BrandLogo class="logo" />
      <nav aria-label="بخش‌های پنل">
        <NuxtLink v-for="link in LINKS" :key="link.to" :to="link.to" :class="{ here: isHere(link.to) }" :aria-current="isHere(link.to) ? 'page' : undefined">
          <component :is="link.icon" :size="20" :stroke-width="1.7" aria-hidden="true" />{{ link.label }}
          <span v-if="'todo' in link && todo?.[link.todo]" class="count">{{ formatNumber(todo[link.todo]) }}<span class="visually-hidden"> مورد باز</span></span>
        </NuxtLink>
      </nav>
      <div class="foot">
        <p v-if="session.user">{{ session.user.full_name }}</p>
        <NuxtLink to="/"><ExternalLink :size="18" aria-hidden="true" />دیدن فروشگاه</NuxtLink>
        <button v-if="session.user && !demo" type="button" @click="leave"><LogOut :size="18" aria-hidden="true" />خروج</button>
      </div>
    </div>
    <div v-if="isOpen" class="veil" @click="isOpen = false" />
    <main id="main" ref="main" tabindex="-1">
      <p v-if="demo" class="demo">نسخهٔ نمایشی: سفارش‌ها و مشتری‌ها نمونه‌اند. هر چیزی را می‌توانی عوض کنی؛ با تازه کردن صفحه، کالاها به حالت اول برمی‌گردند.</p>
      <slot />
    </main>
    <PanelConfirm />
    <ToastMessage />
  </div>
</template>

<style scoped>
.panel { --side: 256px; min-height: 100vh; padding-inline-start: var(--side); background: var(--surface); }
main { max-width: 1320px; margin-inline: auto; padding: 30px clamp(16px, 3vw, 40px) 90px; outline: 0; }
.side { position: fixed; z-index: 20; inset-block: 0; inset-inline-start: 0; width: var(--side); display: flex; flex-direction: column; gap: 26px; padding: 22px 16px; background: var(--ink); color: #fff; overflow-y: auto; }
.logo { padding-inline: 8px; }
nav { display: grid; gap: 4px; }
nav a, .foot a, .foot button { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 46px; padding: 6px 14px; border-radius: 14px; font-size: 15px; color: #c9dcde; transition: background 0.2s, color 0.2s; }
nav a:hover, .foot a:hover, .foot button:hover { background: var(--ink-2); color: #fff; }
nav .here { background: #fff; color: var(--ink); font-weight: 700; }
nav .here svg { color: var(--brand); }
.count { margin-inline-start: auto; min-width: 26px; padding: 0 8px; border-radius: 99px; background: var(--accent); color: var(--ink); text-align: center; font-size: 13px; font-weight: 700; line-height: 24px; }
.foot { margin-top: auto; padding-top: 16px; border-top: 1px solid var(--ink-2); }
.foot p { padding: 0 14px 6px; font-weight: 600; }
.bar { display: none; }
.demo { margin-bottom: 24px; padding: 10px 18px; border-radius: 14px; background: var(--accent-tint); font-size: 14px; }
.skip { position: fixed; z-index: 50; top: -80px; right: 16px; padding: 12px 22px; background: var(--ink); color: #fff; border-radius: 99px; }
.skip:focus { top: 12px; }
@media (max-width: 960px) {
  .panel { padding-inline-start: 0; }
  .bar { position: sticky; z-index: 10; top: 0; display: flex; align-items: center; gap: 8px; padding: 8px; background: var(--ink); color: #fff; }
  .bar button { width: 46px; height: 46px; display: grid; place-items: center; }
  .side { visibility: hidden; transform: translateX(100%); transition: transform 0.25s, visibility 0.25s; padding-top: 70px; }
  .side.open { visibility: visible; transform: none; }
  .bar { z-index: 21; }
  .veil { position: fixed; z-index: 19; inset: 0; background: rgb(from var(--ink) r g b / 0.5); }
  main { padding-top: 20px; }
}
@media print { .side, .bar, .demo, .skip { display: none; } .panel { padding: 0; background: none; } }
</style>
