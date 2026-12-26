<template>
  <section class="page section about">
    <img :src="assetUrl('/scenes/climber.webp')" alt="کوهنوردی با کلاه ایمنی، پای صخره" loading="lazy">
    <div>
      <h2>راهنمایی برای خرید</h2>
      <p>بنویس کجا و چه فصلی می‌روی تا بگوییم چه لازم داری. اگر سفارش داده‌ای، وضعیتش را با کد سفارش ببین.</p>
      <UiButton to="/contact">پرسیدن از ما</UiButton>
      <UiButton to="/track" tone="soft">پیگیری سفارش</UiButton>
    </div>
  </section>
</template>

<style scoped>
.about { display: grid; grid-template-columns: 1.4fr 1fr; gap: clamp(14px, 5vw, 80px); }
img { width: 100%; height: 100%; min-height: calc(380 * var(--u)); max-height: 460px; object-fit: cover; object-position: 50% 72%; border-radius: var(--round-l); }
div { align-self: center; }
h2 { font-size: var(--size-title); }
p { margin: calc(12 * var(--f)) 0 calc(24 * var(--f)); max-width: 46ch; font-size: var(--size-l); }
.button { margin: 0 0 8px max(6px, 14 * var(--u)); }
</style>
