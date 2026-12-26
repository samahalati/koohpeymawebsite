<template>
  <div class="page">
    <PageTitle title="درباره ما" text="کوله، کفش، چادر، کیسه‌خواب، طناب و وسایل کمپ می‌فروشیم." />
    <div class="body">
      <img :src="assetUrl('/scenes/coast_camp.webp')" alt="چادر نارنجی کنار ساحل، زیر آسمان باز">
      <div>
        <p>وزن، جنس و اندازهٔ هر کالا در صفحهٔ خودش نوشته شده است. <NuxtLink to="/shop?has_3d=true">بعضی کالاها</NuxtLink> را می‌توانی بچرخانی و از هر طرف ببینی.</p>
        <p>اگر بین چند کالا مانده‌ای، تا چهارتا را <NuxtLink to="/compare">در یک جدول</NuxtLink> کنار هم بگذار.</p>
        <p>سؤالی داری؟ <NuxtLink to="/contact">برایمان بنویس</NuxtLink>.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.body { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); gap: clamp(24px, 4vw, 64px); align-items: end; }
img { width: 100%; height: clamp(260px, 40vw, 520px); object-fit: cover; border-radius: var(--round-l); }
p { font-size: 18px; line-height: 2.1; }
p + p { margin-top: 14px; }
a { font-weight: 700; text-decoration: underline; text-decoration-color: var(--accent); text-decoration-thickness: 2px; text-underline-offset: 7px; }
a:hover { color: var(--brand); }
@media (max-width: 860px) { .body { grid-template-columns: minmax(0, 1fr); } }
</style>
