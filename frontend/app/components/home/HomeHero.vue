<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

defineProps<{ products: ProductCard[] }>()
</script>

<template>
  <section class="page hero">
    <div class="scene">
      <img class="peak" :src="assetUrl('/journey/peak/0-small.webp')" alt="">
      <img class="hiker" :src="assetUrl('/scenes/hiker.webp')" alt="کوهنوردی با کولهٔ بزرگ و کاپشن" fetchpriority="high">
    </div>
    <div class="intro">
      <h1>لوازم کوه و کمپ، با وزن و اندازهٔ هر کدام</h1>
      <p>از کولهٔ ۷۵ لیتری تا چراغ‌قوه. زیر هر کالا نوشته‌ایم چند کیلوست، از چه ساخته شده و چه اندازه‌ای دارد.</p>
      <UiButton to="/shop" tone="accent">دیدن کالاها</UiButton>
    </div>
    <div class="fresh">
      <h2>تازه‌رسیده‌ها</h2>
      <UiCarousel :items="products" label="تازه‌رسیده‌ها">
        <template #default="{ item }"><ProductMini :product="item" /></template>
      </UiCarousel>
    </div>
  </section>
</template>

<style scoped>
/* three flat blocks: the picture, the words, and the shelf the picture stands behind */
.hero { display: grid; grid-template: 470px auto / 1fr 1.1fr; margin-top: 12px; border-radius: var(--round-l); overflow: hidden; background: var(--tint); }
.intro { order: -1; align-self: stretch; display: grid; align-content: center; justify-items: start; padding: 40px clamp(24px, 4vw, 64px); background: var(--ink); color: #fff; }
h1 { font-size: clamp(30px, 3.4vw, 50px); font-weight: 700; line-height: 1.55; }
p { margin: 14px 0 26px; max-width: 44ch; color: #c9dcde; font-size: 17px; }
.scene { position: relative; overflow: hidden; }
.peak { position: absolute; right: -6%; top: 40px; width: 88%; max-width: none; }
.hiker { position: absolute; left: 2%; top: 26px; height: 640px; width: auto; max-width: none; }
.fresh { grid-column: 1 / -1; position: relative; min-width: 0; padding: 20px 22px 8px; background: var(--brand); --bar: #fff; }
h2 { margin-bottom: 12px; font-size: 20px; color: #fff; }
.fresh > ul { --item: max(250px, (100% - 48px) / 4); --item-gap: 16px; }

@media (max-width: 900px) {
  .hero { grid-template: auto 340px auto / minmax(0, 1fr); }
  .intro { padding: 32px 22px; }
  .scene { order: 0; }
  .hiker { height: 480px; }
  .peak { top: 20px; }
  .fresh { grid-column: 1; padding-inline: 16px; }
}
</style>
