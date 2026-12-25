<script setup lang="ts">
import { Layers } from '@lucide/vue'

const PHOTOS = [['headlamp', 'wall'], ['climber', 'summit']]
</script>

<template>
  <section class="section compare on-dark">
    <UiContours />
    <div class="page inner">
      <div class="photos">
        <div v-for="column in PHOTOS" :key="column[0]">
          <figure v-for="photo in column" :key="photo"><img :src="assetUrl(`/scenes/${photo}.webp`)" alt="" loading="lazy"></figure>
        </div>
      </div>
      <div class="text">
        <UiStar />
        <h2>قبل از خرید، حرفه‌ای انتخاب کن! تجهیزات را کنار هم بگذار</h2>
        <p>روی نشان <Layers :size="19" aria-label="لایه‌ها" /> هر کالا بزن تا به مقایسه برود. وزن، جنس، اندازه و قیمت تا چهار کالا در یک جدول کنار هم می‌آید.</p>
        <div class="row">
          <UiButton to="/compare" tone="white" arrow>رفتن به مقایسه</UiButton>
          <span><b>سامیت تریل</b>ابزارهای کوهنوردی و کمپ</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.compare { position: relative; background: var(--ink); color: #fff; overflow: hidden; isolation: isolate; }
.compare { --contours: 0.1; }
.inner { display: grid; grid-template-columns: 0.8fr 1fr; gap: clamp(28px, 6vw, 90px); align-items: center; height: 520px; }
.photos { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; height: 100%; }
.photos div { display: grid; align-content: start; gap: 20px; }
.photos div:first-child { margin-top: -90px; }
.photos div:last-child { margin-top: -150px; }
figure { height: 330px; border-radius: 0 0 var(--round-m) var(--round-m); overflow: hidden; }
figure + figure { border-radius: var(--round-m); }
figure img { width: 100%; height: 100%; object-fit: cover; }
.text > svg { font-size: 34px; color: var(--accent); margin-bottom: 14px; }
h2 { font-size: clamp(23px, 2.4vw, 33px); max-width: 18em; }
p { margin: 12px 0 26px; max-width: 56ch; color: rgb(255 255 255 / 0.82); }
p svg { display: inline; vertical-align: -4px; color: var(--accent); }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 24px; }
.row span { font-size: 13px; line-height: 1.6; }
.row b { display: block; font: 700 16px/1.6 var(--display); }
@media (max-width: 820px) {
  .inner { grid-template-columns: 1fr; height: auto; padding-bottom: 52px; }
  .photos { height: 320px; overflow: hidden; }
}
</style>
