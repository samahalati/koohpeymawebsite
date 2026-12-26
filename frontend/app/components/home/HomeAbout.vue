<template>
  <section class="page section about">
    <img :src="assetUrl('/scenes/climber.webp')" alt="کوهنوردی با کلاه ایمنی، پای صخره" loading="lazy">
    <div>
      <h2>نمی‌دانی کدام به کارت می‌آید؟</h2>
      <p>مسیر و فصل را بنویس تا راهنمایی‌ات کنیم. اگر خرید کرده‌ای، با کد سفارش ببین بسته کجاست.</p>
      <UiButton to="/contact">پرسیدن از ما</UiButton>
      <UiButton to="/track" tone="quiet">پیگیری سفارش</UiButton>
    </div>
  </section>
</template>

<style scoped>
.about { display: grid; grid-template-columns: 1fr 1fr; border-radius: var(--round-l); overflow: hidden; background: var(--tint); }
img { width: 100%; height: 100%; min-height: 380px; max-height: 460px; object-fit: cover; }
div { align-self: center; padding: 34px clamp(22px, 5vw, 72px); }
h2 { font-size: clamp(25px, 2.8vw, 40px); }
p { margin: 12px 0 24px; max-width: 46ch; font-size: 17px; }
.button { margin-inline-end: 14px; }
@media (max-width: 760px) { .about { grid-template-columns: minmax(0, 1fr); } img { min-height: 0; height: 260px; } }
</style>
