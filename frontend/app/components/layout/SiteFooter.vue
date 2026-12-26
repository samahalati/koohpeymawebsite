<script setup lang="ts">
const { $shop } = useNuxtApp(), { demo, shop } = useRuntimeConfig().public
/** A phone made of digits alone arrives from the environment as a number. */
const phone = String(shop.phone)
const session = useSessionStore(), { data: categories } = useCategories()
const { data: goods } = useAsyncData('footer', async () => (await $shop.products({ ordering: '-popular', page_size: 3 })).results)

const columns = computed(() => [
  { title: 'دسترسی سریع', links: [['خانه', '/'], ['فروشگاه', '/shop'], ['وبلاگ', '/blog'], ['درباره ما', '/about'], ['تماس با ما', '/contact']] },
  { title: 'دسته‌بندی', links: categories.value.slice(0, 5).map(({ name, slug }) => [name, `/shop?category=${slug}`]) },
  { title: 'خدمات مشتریان', links: [['پیگیری سفارش', '/track'], ['مقایسهٔ کالاها', '/compare'], ['نشان‌شده‌ها', '/wishlist'], [session.user?.is_staff ? 'پنل مدیریت' : 'حساب من', session.home]] },
])
/** The licence marks the shop has. The preview shows where they will stand. */
const marks = [['نماد اعتماد', shop.enamad], ['ساماندهی', shop.samandehi]].filter(([, link]) => link || demo)
const social = ([['اینستاگرام', 'instagram'], ['تلگرام', 'telegram']] as const).filter(([, name]) => shop[name])
const CREDITS = [
  ['عکس‌های کوه و طبیعت: Pexels', 'https://www.pexels.com/license/'],
  ['مدل‌ها و عکس کالاها: Amazon Berkeley Objects (CC BY ۴٫۰، پس‌زمینه حذف و حجم کم شده)', 'https://amazon-berkeley-objects.s3.amazonaws.com/index.html'],
  ['آیکون‌ها: Phosphor و Game Icons (CC BY ۳٫۰)', 'https://game-icons.net'],
  ['ارتفاع‌های نقشه: Terrain Tiles', 'https://registry.opendata.aws/terrain-tiles/'],
] as const
</script>

<template>
  <footer class="footer on-dark">
    <!-- white pieces over the dark card cut its top edge: two slopes and the dip that carries the name -->
    <i class="slope" /><i class="slope left" />
    <svg class="dip" viewBox="0 0 360 74" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0V18C22 18 34 21 48 31L88 59C102 69 112 73 128 73H232C248 73 258 69 272 59L312 31C326 21 338 18 360 18V0Z" /></svg>
    <div class="name"><BrandLogo /><p>لوازم کوهنوردی و کمپ</p></div>

    <div class="page inside">
      <div class="links">
        <nav v-for="column in columns" :key="column.title" :aria-label="column.title">
          <h2>{{ column.title }}</h2>
          <NuxtLink v-for="[label, to] in column.links" :key="to" :to="to!">{{ label }}</NuxtLink>
        </nav>
      </div>
      <div class="side">
        <ul v-if="goods?.length" class="goods" aria-label="پرفروش‌ها">
          <li v-for="product in goods" :key="product.slug">
            <NuxtLink :to="`/product/${product.slug}`"><span>{{ product.kind }} {{ product.name }}</span><span class="cost"><small v-if="product.discount_percent">{{ formatNumber(product.discount_percent) }}٪</small><UiPrice :price="product.price" :final-price="product.final_price" /></span></NuxtLink>
          </li>
        </ul>
        <div class="map">
          <img :src="assetUrl('/scenes/map.webp')" alt="نقشهٔ ارتفاعی کوه‌های شمال تهران" loading="lazy" width="1020" height="576">
          <UiButton v-if="shop.map" :href="shop.map" tone="white" target="_blank" rel="noopener">مشاهده روی نقشه</UiButton>
          <UiButton v-else to="/contact" tone="white">راه‌های تماس</UiButton>
        </div>
        <ul v-if="marks.length" class="marks">
          <li v-for="[label, link] in marks" :key="label"><component :is="link ? 'a' : 'span'" :href="link || undefined" target="_blank" rel="noopener"><UiIcon name="shield" :size="26" />{{ link ? label : `جای ${label}` }}</component></li>
        </ul>
      </div>
      <div class="reach">
        <div class="call">
          <UiIcon name="phone" :size="30" />
          <p v-if="phone || shop.email">
            <a v-if="phone" :href="`tel:${phone.replaceAll(' ', '')}`" class="phone"><bdi>{{ formatDigits(phone) }}</bdi></a>
            <a v-if="shop.email" :href="`mailto:${shop.email}`"><bdi>{{ shop.email }}</bdi></a>
            <small v-if="shop.hours">{{ shop.hours }}<template v-if="demo"> (نمونه)</template></small>
          </p>
          <p v-else><NuxtLink to="/contact" class="phone">برایمان بنویس</NuxtLink><small>با شماره‌ای که می‌نویسی جواب می‌دهیم.</small></p>
        </div>
        <NewsletterForm />
        <p v-if="social.length" class="social">شبکه‌های اجتماعی<a v-for="[label, name] in social" :key="name" :href="shop[name]" :aria-label="label" target="_blank" rel="noopener"><UiIcon :name="name" /></a></p>
      </div>
      <section class="about">
        <h2>درباره فروشگاه<span>سامیت تریل</span></h2>
        <p>کوله، کفش، چادر، کیسه‌خواب، طناب و وسایل کمپ می‌فروشیم. وزن، جنس و اندازهٔ هر کالا در صفحهٔ خودش نوشته شده و بعضی کالاها را می‌شود چرخاند و از هر طرف دید. اگر بین چند کالا مانده‌ای، تا چهارتا را در یک جدول کنار هم بگذار. سؤالت را هم می‌توانی از صفحهٔ تماس بپرسی.</p>
      </section>
      <ul class="credits"><li v-for="[label, href] in CREDITS" :key="href"><a :href="href" target="_blank" rel="noopener">{{ label }}</a></li></ul>
    </div>
  </footer>
</template>

<style scoped>
/* one dark card with round corners on the white page, as in the owner's picture */
.footer { --dip: min(360px, 76%); --fall: 18px; --round: clamp(28px, 4vw, 48px); position: relative; margin: calc(var(--gap-section) + 24px) clamp(6px, 0.8vw, 12px) 12px; padding: 118px 0 22px; border-radius: var(--round); background: var(--ink); color: #fff; }
.slope { position: absolute; top: -1px; right: var(--round); left: calc(50% + var(--dip) / 2 - 1px); height: var(--fall); background: var(--paper); clip-path: polygon(0 0, 100% 0, 0 100%); }
.slope.left { right: calc(50% + var(--dip) / 2 - 1px); left: var(--round); clip-path: polygon(0 0, 100% 0, 100% 100%); }
.dip { position: absolute; top: calc(var(--fall) - 19px); left: calc(50% - var(--dip) / 2); width: var(--dip); height: 74px; fill: var(--paper); }
.name { --logo: 64px; position: absolute; top: calc(var(--fall) - 44px); left: 50%; translate: -50% 0; display: grid; justify-items: center; color: var(--ink); font-size: var(--size-s); line-height: 1.6; white-space: nowrap; }
.inside { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.75fr); gap: 44px clamp(28px, 4vw, 64px); width: min(1180px, 100% - 2 * clamp(20px, 4vw, 56px)); }

h2 { margin-bottom: 8px; font: 700 var(--size-s)/1.8 var(--text); }
.links { display: grid; grid-template-columns: repeat(3, auto); justify-content: space-between; gap: 24px; }
nav { display: grid; align-content: start; }
nav a { min-height: 34px; display: flex; align-items: center; font-size: var(--size-s); color: var(--on-ink-2); white-space: nowrap; }
@media (hover: hover) { nav a:hover, .credits a:hover, .goods a:hover span, .call a:hover { color: var(--accent); } }

.side { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr) auto; gap: 24px; align-items: start; }
.side:not(:has(.marks)) { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); }
.goods { display: grid; gap: 6px; }
.goods a { display: flex; align-items: center; justify-content: space-between; gap: 14px; min-height: 58px; font-size: var(--size-s); line-height: 1.7; }
.cost { flex: none; display: flex; align-items: center; gap: 8px; }
.cost > small { padding: 0 8px; border-radius: var(--round-control); background: #fff; color: var(--ink); font-size: var(--size-s); font-weight: 700; line-height: 22px; }
.goods :deep(b) { font-size: var(--size-m); white-space: nowrap; }
.goods :deep(s), .goods :deep(b small) { color: var(--on-ink-2); }
.map { position: relative; height: 186px; border-radius: var(--round-l); overflow: hidden; background: var(--tint); }
.map img { width: 100%; height: 100%; object-fit: cover; }
.map .button { --control: 44px; position: absolute; right: 12px; bottom: 12px; padding-inline: 18px; font-size: var(--size-s); }
.marks { display: grid; gap: 14px; }
.marks li > * { padding-inline: 10px; text-align: center; width: 86px; height: 86px; display: grid; place-content: center; justify-items: center; gap: 4px; border-radius: var(--round-l); background: var(--ink-2); font-size: var(--size-s); line-height: 1.4; color: var(--on-ink); }

.reach { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 18px; }
.call { display: flex; align-items: center; gap: 14px; }
.call p { display: flex; flex-wrap: wrap; align-items: center; gap: 0 16px; }
.call a { min-height: 34px; display: inline-flex; align-items: center; color: var(--on-ink-2); }
.call .phone { font-weight: 700; font-size: var(--size-l); color: #fff; }
.call small { flex-basis: 100%; font-size: var(--size-s); color: var(--on-ink-2); }
.social { display: flex; align-items: center; gap: 4px; font-size: var(--size-s); color: var(--on-ink-2); }
.social a { width: 44px; height: 44px; display: grid; place-items: center; color: #fff; }
.about { padding: 22px 26px 26px; border-radius: var(--round-l); background: var(--ink-2); }
.about h2 { display: flex; justify-content: space-between; font-size: var(--size-m); }
.about p { font-size: var(--size-s); line-height: 2.1; color: var(--on-ink); }
.credits { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 0 24px; font-size: var(--size-s); color: var(--on-ink-2); }
.credits a { display: inline-block; padding-block: 6px; }

@media (max-width: 1100px) { .inside { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 700px) {
  /* no room for a slope between the corner and the dip */
  .footer { --fall: 0px; padding-top: 92px; }
  .links { grid-template-columns: repeat(2, 1fr); }
  .side, .side:not(:has(.marks)) { grid-template-columns: minmax(0, 1fr); }
  .marks { grid-template-columns: 1fr 1fr; }
  .marks li > * { width: 100%; }
  .about { padding: 18px 20px 22px; }
}
</style>
