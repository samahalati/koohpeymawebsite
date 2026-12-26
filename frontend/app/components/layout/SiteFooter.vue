<script setup lang="ts">
const session = useSessionStore(), { data: categories } = useCategories()
const columns = computed(() => [
  { title: 'خرید', links: [['همهٔ کالاها', '/shop'], ['پیگیری سفارش', '/track'], ['مقایسهٔ کالاها', '/compare'], ['نشان‌شده‌ها', '/wishlist'], [session.user?.is_staff ? 'پنل مدیریت' : 'حساب من', session.home]] },
  { title: 'دسته‌ها', links: categories.value.slice(0, 5).map(({ name, slug }) => [name, `/shop?category=${slug}`]) },
  { title: 'سامیت تریل', links: [['درباره ما', '/about'], ['وبلاگ', '/blog'], ['تماس با ما', '/contact']] },
])
const CREDITS = [
  ['عکس‌های کوه و طبیعت: Pexels', 'https://www.pexels.com/license/'],
  ['مدل‌ها و عکس کالاها: Amazon Berkeley Objects (CC BY 4.0، پس‌زمینه حذف و حجم کم شده)', 'https://amazon-berkeley-objects.s3.amazonaws.com/index.html'],
  ['آیکون‌ها: Phosphor و Game Icons (CC BY 3.0)', 'https://game-icons.net'],
] as const
</script>

<template>
  <footer class="footer on-dark">
    <div class="page">
      <div class="top">
        <nav v-for="column in columns" :key="column.title" :aria-label="column.title">
          <h2>{{ column.title }}</h2>
          <NuxtLink v-for="[label, to] in column.links" :key="to" :to="to!">{{ label }}</NuxtLink>
        </nav>
        <NewsletterForm class="news" />
        <BrandLogo class="logo" />
      </div>
      <ul class="credits"><li v-for="[label, href] in CREDITS" :key="href"><a :href="href" target="_blank" rel="noopener">{{ label }}</a></li></ul>
    </div>
  </footer>
</template>

<style scoped>
.footer { margin-top: var(--gap-section); padding-block: 56px 26px; background: var(--ink); color: #fff; }
.top { display: grid; grid-template-columns: repeat(3, auto) minmax(250px, 340px) auto; justify-content: space-between; gap: 36px; align-items: start; }
h2 { margin-bottom: 8px; font: 700 var(--size-l)/1.6 var(--text); }
nav { display: grid; }
nav a { min-height: 42px; display: flex; align-items: center; color: var(--on-ink-2); white-space: nowrap; }
@media (hover: hover) { nav a:hover, .credits a:hover { color: var(--accent); } }
/* the logo's dark green needs a light ground */
.logo { --logo: 84px; justify-self: end; padding: 12px 16px; border-radius: var(--round-s); background: #fff; }
.credits { display: flex; flex-wrap: wrap; gap: 0 24px; margin-top: 40px; padding-top: 14px; border-top: 1px solid var(--ink-2); font-size: var(--size-s); color: var(--on-ink-2); }
.credits a { display: inline-block; padding-block: 6px; }
@media (max-width: 1000px) { .top { grid-template-columns: repeat(3, 1fr); } .news { grid-column: span 2; } }
@media (max-width: 620px) { .top { grid-template-columns: 1fr 1fr; } .news, .logo { grid-column: 1 / -1; } }
</style>
