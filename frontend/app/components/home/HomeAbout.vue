<template>
  <section class="about">
    <img :src="assetUrl('/scenes/climber.webp')" alt="کوهنوردی با کلاه ایمنی، پای صخره" loading="lazy">
    <div>
      <h2>راهنمایی برای خرید</h2>
      <p>بنویس کجا و چه فصلی می‌روی تا بگوییم چه لازم داری. اگر سفارش داده‌ای، وضعیتش را با کد سفارش ببین.</p>
      <NuxtLink class="link" to="/contact">پرسیدن از ما</NuxtLink>
      <NuxtLink class="link" to="/track">پیگیری سفارش</NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.about { display: flex; flex-wrap: wrap; align-content: start; gap: 10px 20px; }
img { flex: 1 1 130px; width: 0; height: max(110px, 240 * var(--u)); object-fit: cover; object-position: 50% 72%; border-radius: var(--round-l); }
div { flex: 1.1 1 130px; align-self: center; }
h2 { font-size: var(--size-title); }
p { margin: 4px 0 8px; color: var(--muted); }
.link { margin-inline: -12px 16px; }
</style>
