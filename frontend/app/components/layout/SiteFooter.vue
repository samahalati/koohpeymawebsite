<script setup lang="ts">
import { Layers, Mountain, PackageSearch } from '@lucide/vue'

const { $shop } = useNuxtApp(), { demo } = useRuntimeConfig().public, session = useSessionStore()
const { data: categories } = useCategories()
const { data: deals } = useAsyncData('footer-deals', async () => (await $shop.products({ on_sale: true, page_size: 3 })).results, { default: () => [] })
const columns = computed(() => [
  { title: 'خدمات مشتریان', links: [['پیگیری سفارش', '/track'], ['مقایسهٔ محصولات', '/compare'], ['نشان‌شده‌ها', '/wishlist'], ['تماس با ما', '/contact']] },
  { title: 'دسته‌بندی', links: categories.value.slice(0, 4).map(({ name, slug }) => [name, `/shop?category=${slug}`]) },
  { title: 'دسترسی سریع', links: [['خانه', '/'], ['فروشگاه', '/shop'], ['وبلاگ', '/blog'], ['درباره ما', '/about'], ...(demo || session.user?.is_staff ? [['پنل مدیریت', '/panel']] : [])] },
])
const CREDITS = [
  ['عکس‌های کوه و طبیعت: Pexels', 'https://www.pexels.com/license/'],
  ['مدل‌ها و عکس‌های چرخان: Amazon Berkeley Objects (CC BY 4.0، پس‌زمینه حذف و حجم کم شده)', 'https://amazon-berkeley-objects.s3.amazonaws.com/index.html'],
  ['کفش: © 2021 Shopify، CC BY 4.0', 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe'],
] as const

async function openJourney() {
  await navigateTo('/')
  document.getElementById('journey')?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <UiNotched class="footer on-dark" role="contentinfo" :mouth="250" :depth="66">
    <template #title><BrandLogo class="logo" /></template>
    <div class="top">
      <nav v-for="column in columns" :key="column.title" :aria-label="column.title">
        <h2>{{ column.title }}</h2>
        <NuxtLink v-for="[label, to] in column.links" :key="to" :to="to!">{{ label }}</NuxtLink>
      </nav>
      <ul class="deals" aria-label="تخفیف‌دارها">
        <li v-for="product in deals" :key="product.slug">
          <NuxtLink :to="`/product/${product.slug}`"><span>{{ product.kind }}<br>{{ product.name }}</span><i>٪{{ formatCount(product.discount_percent) }}</i><UiPrice :price="product.price" :final-price="product.final_price" /></NuxtLink>
        </li>
      </ul>
      <button type="button" class="map" @click="openJourney">
        <img :src="assetUrl('/journey/lake/still.webp')" alt="" loading="lazy">
        <span><Mountain :size="18" />مسیر سه‌بعدی را ببین</span>
      </button>
      <div class="tiles">
        <NuxtLink to="/track"><PackageSearch :size="26" :stroke-width="1.5" />پیگیری</NuxtLink>
        <NuxtLink to="/compare"><Layers :size="26" :stroke-width="1.5" />مقایسه</NuxtLink>
      </div>
    </div>
    <div class="bottom">
      <NewsletterForm />
      <section class="about">
        <h2>درباره فروشگاه</h2>
        <p>کوله، کفش، چادر، کیسه‌خواب، طناب و وسایل کمپ می‌فروشیم. مشخصات هر کالا در صفحهٔ خودش هست و چندتایشان نمای سه‌بعدی دارند.</p>
      </section>
    </div>
    <ul class="credits"><li v-for="[label, href] in CREDITS" :key="href"><a :href="href" target="_blank" rel="noopener">{{ label }}</a></li></ul>
  </UiNotched>
</template>

<style scoped>
.footer { --shape: var(--ink); width: calc(100% - 2 * clamp(8px, 1vw, 16px)); margin: var(--gap-section) auto clamp(8px, 1vw, 16px); padding: 136px max(20px, (100% - 1230px) / 2) 34px; color: #fff; }
.logo { color: var(--ink); pointer-events: auto; text-align: start; }
.top { display: grid; grid-template-columns: repeat(3, auto) minmax(230px, 1.3fr) minmax(220px, 1.4fr) 92px; gap: clamp(18px, 2.2vw, 34px); }
h2 { font: 700 16px/1.6 var(--text); margin-bottom: 8px; }
nav { display: grid; align-content: start; }
nav a { min-height: 40px; display: flex; align-items: center; font-size: 15px; color: rgb(255 255 255 / 0.72); white-space: nowrap; }
nav a:hover, .credits a:hover { color: var(--accent); }
.deals { display: grid; gap: 10px; align-content: start; }
.deals a { display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 10px; font-size: 14px; line-height: 1.6; padding-block: 4px; }
.deals i { font-style: normal; font-weight: 700; background: var(--accent); color: var(--ink); border-radius: 8px; padding: 1px 8px; }
.deals :deep(s), .deals :deep(small) { color: rgb(255 255 255 / 0.66); }
.map { position: relative; border-radius: var(--round-m); overflow: hidden; min-height: 180px; }
.map img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s; }
.map:hover img { transform: scale(1.06); }
.map span { position: absolute; inset: auto auto 12px 12px; display: flex; gap: 8px; align-items: center; min-height: 44px; padding: 0 18px; border-radius: 99px; background: #fff; color: var(--ink); font-size: 14px; font-weight: 600; }
.tiles { display: grid; gap: 12px; }
.tiles a { display: grid; place-content: center; justify-items: center; gap: 4px; min-height: 84px; border-radius: 20px; background: rgb(255 255 255 / 0.08); font-size: 14px; }
.tiles a:hover { background: var(--brand); }
.bottom { display: grid; grid-template-columns: minmax(260px, 1fr) 2.4fr; gap: clamp(20px, 3vw, 44px); margin-top: 36px; align-items: start; }
.about { padding: 22px 28px; border-radius: var(--round-m); background: rgb(255 255 255 / 0.06); font-size: 15px; }
.about p { color: rgb(255 255 255 / 0.78); max-width: 78ch; }
.credits { display: flex; flex-wrap: wrap; gap: 0 22px; margin-top: 24px; font-size: 13px; color: rgb(255 255 255 / 0.66); }
.credits a { display: inline-block; padding-block: 6px; }
@media (max-width: 1100px) { .top { grid-template-columns: repeat(3, 1fr); } .deals { grid-column: span 3; } .map { grid-column: span 2; } }
@media (max-width: 720px) {
  .footer { padding-top: 124px; }
  .top { grid-template-columns: 1fr 1fr; }
  .deals, .map { grid-column: 1 / -1; }
  .tiles { grid-column: 1 / -1; grid-template-columns: 1fr 1fr; }
  .bottom { grid-template-columns: minmax(0, 1fr); }
  .logo :deep(svg) { width: 34px; }
}
</style>
