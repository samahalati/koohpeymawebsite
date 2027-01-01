<script setup lang="ts">
import type { IconName } from '~/utils/icons'

const { $shop } = useNuxtApp(), { demo, shop } = useRuntimeConfig().public
/** A phone made of digits alone arrives from the environment as a number. */
const phone = String(shop.phone)
const session = useSessionStore(), { data: categories } = useCategories()
const { data: goods } = useAsyncData('footer', async () => (await $shop.products({ ordering: '-popular', page_size: 3 })).results)

type Link = [label: string, to: string, icon?: IconName]
const columns = computed(() => [
  { title: 'دسترسی سریع', links: [['خانه', '/'], ['فروشگاه', '/shop'], ['وبلاگ', '/blog'], ['درباره ما', '/about'], ['تماس با ما', '/contact']] as Link[] },
  { title: 'دسته‌بندی', links: categories.value.slice(0, 5).map((category): Link => [category.name, `/shop?category=${category.slug}`, gearIcon(category)]) },
  { title: 'خدمات مشتریان', links: [['پیگیری سفارش', '/track'], ['مقایسهٔ کالاها', '/compare'], ['نشان‌شده‌ها', '/wishlist'], [session.user?.is_staff ? 'پنل مدیریت' : 'حساب من', session.home]] as Link[] },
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
          <NuxtLink v-for="[label, to, icon] in column.links" :key="to" :to="to"><UiIcon v-if="icon" :name="icon" :size="16" />{{ label }}</NuxtLink>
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
.footer { --dip: clamp(270px, 235px + 9.2vw, 360px); --fall: clamp(0px, 2.4vw - 9px, 18px); --round: clamp(18px, 2vw, 26px); position: relative; margin: calc(var(--gap-section) + 30px) clamp(6px, 0.8vw, 12px) 12px; padding: clamp(80px, 74px + 1.4vw, 94px) 0 12px; border-radius: var(--round); background: var(--ink); color: #fff; }
.slope { position: absolute; top: -1px; right: var(--round); left: calc(50% + var(--dip) / 2 - 1px); height: var(--fall); background: var(--paper); clip-path: polygon(0 0, 100% 0, 0 100%); }
.slope.left { right: calc(50% + var(--dip) / 2 - 1px); left: var(--round); clip-path: polygon(0 0, 100% 0, 100% 100%); }
.dip { position: absolute; top: calc(var(--fall) - 19px); left: calc(50% - var(--dip) / 2); width: var(--dip); height: 74px; fill: var(--paper); }
.name { --logo: 54px; position: absolute; top: calc(var(--fall) - 44px); left: 50%; translate: -50% 0; display: grid; justify-items: center; color: var(--ink); font-size: var(--size-s); line-height: 1.6; white-space: nowrap; }
/* two rows of a narrow and a wide block. Where the six columns of the first row do not fit beside each other, the links stand above the rest */
.inside { --gap: clamp(16px, 4vw, 64px); display: flex; flex-wrap: wrap; gap: calc(26 * var(--f)) var(--gap); width: min(1120px, 100% - 2 * clamp(12px, 4vw, 56px)); }
.links { flex: 1 1 max(300px, (100% - var(--gap)) * 0.36); }
.side { flex: 1 1 max(330px, (100% - var(--gap)) * 0.63); }
.reach { flex: 0 0 max(162px, (100% - var(--gap)) * 0.3636); }
.about { flex: 1 1 0; }
.links, .side, .reach, .about { min-width: 0; }

h2 { margin-bottom: 8px; font: 700 var(--size-s)/1.8 var(--text); }
/* a long category takes a second line and leaves the next column its room */
.links { display: grid; grid-template-columns: repeat(3, auto); justify-content: space-between; gap: 12px; }
nav { display: grid; align-content: start; }
nav a { min-height: 30px; display: flex; align-items: center; gap: 7px; font-size: var(--size-s); line-height: 1.5; color: var(--on-ink-2); }
nav h2 { white-space: nowrap; }
@media (hover: hover) { nav a:hover, .credits a:hover, .goods a:hover span, .call a:hover { color: #fff; } }

.side { display: grid; grid-template-columns: minmax(min(158px, 48%), 1.1fr) minmax(0, 1fr) auto; gap: max(10px, 24 * var(--u)); align-items: start; }
.side:not(:has(.marks)) { grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); }
.goods { display: grid; gap: 6px; }
.goods a { display: flex; align-items: center; justify-content: space-between; gap: 0 max(6px, 14 * var(--u)); min-height: 44px; font-size: var(--size-s); line-height: 1.6; }
.goods a > span:first-child { min-width: 0; overflow-wrap: anywhere; }
.cost { flex: none; display: flex; flex-wrap: wrap-reverse; justify-content: end; align-items: center; gap: 0 8px; max-width: 58%; }
.cost > small { padding: 0 8px; border-radius: var(--round-control); background: #fff; color: var(--ink); font-size: var(--size-s); font-weight: 700; line-height: 22px; }
.goods :deep(b) { font-size: var(--size-m); white-space: nowrap; }
.goods :deep(s), .goods :deep(b small) { color: var(--on-ink-2); }
.map { position: relative; height: max(140px, 150 * var(--f)); border-radius: var(--round-l); overflow: hidden; background: var(--tint); }
.map img { width: 100%; height: 100%; object-fit: cover; }
.map .button { --control: 36px; position: absolute; right: max(4px, 12 * var(--u)); bottom: max(4px, 12 * var(--u)); max-width: calc(100% - 8px); padding: 0 max(5px, 18 * var(--u)); text-align: center; font-size: var(--size-s); line-height: 1.4; white-space: normal; }
.marks { display: grid; gap: 10px; }
.marks li > * { padding-inline: 6px; text-align: center; width: max(62px, 86 * var(--u)); height: max(66px, 70 * var(--f)); display: grid; place-content: center; justify-items: center; gap: 4px; border-radius: var(--round-l); background: var(--ink-2); font-size: var(--size-s); line-height: 1.4; color: var(--on-ink); }

.reach { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 18px; }
.call { display: flex; align-items: center; gap: max(6px, 14 * var(--u)); }
.call p { display: flex; flex-wrap: wrap; align-items: center; gap: 0 16px; }
.call a { min-height: 34px; display: inline-flex; align-items: center; color: var(--on-ink-2); }
.call .phone { font-weight: 700; font-size: var(--size-l); color: #fff; }
.call small { flex-basis: 100%; font-size: var(--size-s); color: var(--on-ink-2); }
.social { display: flex; align-items: center; gap: 4px; font-size: var(--size-s); color: var(--on-ink-2); }
.social a { width: 44px; height: 44px; display: grid; place-items: center; color: #fff; }
.about { padding: calc(14 * var(--f)) max(14px, 20 * var(--u)) calc(16 * var(--f)); border-radius: var(--round-l); background: var(--ink-2); }
.about h2 { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 12px; font-size: var(--size-m); }
.about p { font-size: var(--size-s); line-height: 1.95; color: var(--on-ink); }
.credits { flex-basis: 100%; display: flex; flex-wrap: wrap; gap: 0 24px; font-size: 12px; color: var(--on-ink-2); }
.credits a { display: inline-block; padding-block: 6px; }
</style>
