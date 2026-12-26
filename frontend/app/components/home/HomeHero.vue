<template>
  <section class="hero">
    <img :src="assetUrl('/scenes/snow_camp.webp')" alt="چادر نارنجی میان سنگ‌ها، پای کوه برفی" fetchpriority="high">
    <div class="page">
      <h1>کوله، کفش و&nbsp;چادر<br>برای کوه</h1>
      <p>وزن، جنس و اندازهٔ هر کالا را پیش از خرید ببین.</p>
      <UiButton to="/shop">دیدن کالاها</UiButton>
    </div>
  </section>
</template>

<style scoped>
/* one photograph from edge to edge; the words stand in its empty sky */
.hero { position: relative; margin-top: 16px; background: #babdc7; }
img { display: block; width: 100%; height: clamp(520px, 44vw, 760px); object-fit: cover; object-position: 50% 6%; }
.page { position: absolute; inset: clamp(36px, 4.4vw, 84px) 0 auto; }
h1 { font-size: clamp(34px, 3.9vw, 66px); font-weight: 700; line-height: 1.35; }
p { margin: 6px 0 22px; font-size: 18px; }
@media (max-width: 760px) {
  .page { position: static; padding-block: 18px 0; }
  .hero { display: flex; flex-direction: column-reverse; margin-top: 0; background: none; }
  img { height: 300px; margin-top: 20px; object-position: 50% 80%; }
}
</style>
