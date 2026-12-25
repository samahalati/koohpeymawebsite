<script setup lang="ts">
const POINTS = [
  { title: 'مشخصات کامل', text: 'وزن، جنس و اندازهٔ هر کالا در صفحهٔ خودش نوشته شده است.' },
  { title: 'نمای سه‌بعدی', text: 'بعضی کالاها را می‌توانی بچرخانی و از نزدیک ببینی.', to: '/shop?has_model=true', link: 'دیدن کالاهای سه‌بعدی' },
  { title: 'مقایسهٔ کنار هم', text: 'تا چهار کالا در یک جدول می‌آیند تا راحت‌تر انتخاب کنی.', to: '/compare', link: 'رفتن به مقایسه' },
]
</script>

<template>
  <div class="page">
    <PageTitle title="درباره ما" text="سامیت تریل لوازم کوهنوردی و کمپ را کنار هم می‌گذارد؛ از بوت و کوله تا چادر و کیسه‌خواب." />
    <img :src="assetUrl('/scenes/snow_camp.webp')" alt="چادر نارنجی میان سنگ‌ها و کوه‌های برفی">
    <ul>
      <li v-for="point in POINTS" :key="point.title"><h2>{{ point.title }}</h2><p>{{ point.text }}</p><UiButton v-if="point.to" :to="point.to" tone="quiet" arrow>{{ point.link }}</UiButton></li>
    </ul>
  </div>
</template>

<style scoped>
img { width: 100%; height: clamp(240px, 38vw, 480px); object-fit: cover; border-radius: var(--round-l); }
ul { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(20px, 3vw, 48px); margin-top: 40px; }
h2 { font-size: 21px; margin-bottom: 6px; }
p { color: var(--muted); }
li .button { margin-top: 6px; }
@media (max-width: 760px) { ul { grid-template-columns: minmax(0, 1fr); } }
</style>
