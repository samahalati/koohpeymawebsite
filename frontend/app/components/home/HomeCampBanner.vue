<template>
  <section class="page section">
    <NuxtLink to="/shop?category=tents" class="banner">
      <h2>چادر، کیسه‌خواب، فانوس<br>وسایل یک شب کمپ<span>دیدن چادرها</span></h2>
      <img :src="assetUrl('/scenes/lantern.webp')" alt="" loading="lazy">
    </NuxtLink>
  </section>
</template>

<style scoped>
.banner { display: grid; grid-template-columns: 1fr 1fr; border-radius: var(--round-l); overflow: hidden; color: #fff; background: #0d0a08; }
h2 { align-self: center; padding: 30px clamp(22px, 5vw, 70px); font-size: clamp(22px, 2.6vw, 36px); line-height: 1.8; }
span { display: block; font: 700 16px/2.6 var(--text); text-decoration: underline; text-decoration-color: var(--accent); text-decoration-thickness: 3px; text-underline-offset: 8px; }
.banner:hover span { color: var(--accent); }
img { width: 100%; height: 290px; object-fit: cover; object-position: 50% 62%; }
@media (max-width: 640px) { .banner { grid-template-columns: 1fr; } img { height: 230px; order: -1; } }
</style>
