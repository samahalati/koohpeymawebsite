<template>
  <section class="page section">
    <NuxtLink to="/shop?category=tents" class="banner">
      <img :src="assetUrl('/scenes/lantern.webp')" alt="" loading="lazy">
      <h2>ابزارهای حرفه‌ای کمپینگ و کوهنوردی<br>شروع ماجراجویی تازه…</h2>
      <span>مشاهده و انتخاب</span>
    </NuxtLink>
  </section>
</template>

<style scoped>
.banner { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 20px; min-height: 230px; padding: 28px clamp(22px, 5vw, 70px); border-radius: var(--round-l); overflow: hidden; color: #fff; background: #0d0a08; isolation: isolate; }
img { position: absolute; inset: 0 auto 0 0; z-index: -1; width: 70%; height: 100%; mask: linear-gradient(to left, transparent, #000 34%); object-fit: cover; object-position: 50% 62%; transition: transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1); }
.banner:hover img { transform: scale(1.04); }
h2 { font-size: clamp(20px, 2.2vw, 30px); line-height: 1.8; text-shadow: 0 2px 20px #000; }
span { padding: 11px 24px; border-radius: 99px; background: #fff; color: var(--ink); font-weight: 600; font-size: 15px; transition: background 0.2s; white-space: nowrap; }
.banner:hover span { background: var(--accent); }
@media (max-width: 640px) { img { width: 100%; mask: linear-gradient(#000 55%, transparent); } .banner { flex-direction: column; align-items: start; justify-content: end; min-height: 330px; background: linear-gradient(transparent, #0d0a08); } }
</style>
