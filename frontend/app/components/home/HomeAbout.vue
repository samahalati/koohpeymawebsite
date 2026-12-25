<template>
  <section class="page section about">
    <div class="lead">
      <h2>نمی‌دانی کدام به کارت می‌آید؟ <UiStar /> از ما بپرس</h2>
      <p>مسیر و فصل را بنویس تا راهنمایی‌ات کنیم. اگر خرید کرده‌ای، با کد سفارش ببین بسته کجاست.</p>
      <div class="row">
        <UiButton to="/contact" arrow>تماس با ما</UiButton>
        <UiButton to="/track" tone="quiet" arrow>پیگیری سفارش</UiButton>
      </div>
    </div>
    <div class="collage" aria-hidden="true">
      <img class="hill" :src="assetUrl('/journey/peak/0-small.webp')" alt="" loading="lazy">
      <img class="tool haul" :src="assetUrl('/scenes/tool-pack.webp')" alt="" loading="lazy">
      <img class="tool boot" :src="assetUrl('/scenes/tool-boot.webp')" alt="" loading="lazy">
      <img class="tool bottle" :src="assetUrl('/scenes/tool-bottle.webp')" alt="" loading="lazy">
      <img class="hiker" :src="assetUrl('/scenes/hiker.webp')" alt="" loading="lazy">
    </div>
    <div class="note">
      <UiStar />
      <p><b>وزن، جنس و اندازه</b> در صفحهٔ هر کالا هست، تا قبل از خرید بدانی کوله‌ات چقدر سنگین می‌شود.</p>
      <p>بین دو کالا مانده‌ای؟ <b>نشان لایه‌ها</b> را روی هر دو بزن تا مشخصاتشان در یک جدول بیاید.</p>
    </div>
  </section>
</template>

<style scoped>
.about { display: grid; grid-template-columns: 1fr 1.05fr 1fr; gap: clamp(20px, 3vw, 44px); align-items: center; }
h2 { font-size: clamp(23px, 2.2vw, 31px); line-height: 1.8; }
h2 svg { display: inline; color: var(--accent); vertical-align: -0.1em; }
.lead p { margin: 12px 0 22px; color: var(--muted); }
.row { display: flex; flex-wrap: wrap; gap: 10px 14px; }
.collage { position: relative; height: 490px; margin-inline: -54px; mask: linear-gradient(#000 66%, transparent 98%); }
.collage img { position: absolute; }
.hill { inset: 24px 0 auto; width: 100%; mask: linear-gradient(90deg, transparent, #000 16% 84%, transparent); }
.hiker { height: 590px; left: 50%; top: 0; translate: -50%; max-width: none; }
.tool { object-fit: contain; }
.haul { width: 33%; right: 2%; top: 170px; rotate: 9deg; }
.boot { width: 33%; left: 2%; top: 250px; rotate: -8deg; }
.bottle { height: 150px; left: 12%; top: 100px; rotate: -14deg; }
.note { position: relative; padding: 30px 28px; border-radius: var(--round-l); background: var(--surface); display: grid; gap: 12px; }
.note > svg { position: absolute; top: -18px; right: 32%; font-size: 34px; color: var(--accent); }
.note p { color: var(--muted); }
.note b { color: var(--ink); }
@media (max-width: 1000px) { .collage { margin-inline: 0; overflow: hidden; } .about { grid-template-columns: 1fr 1fr; } .note { grid-column: 1 / -1; } }
@media (max-width: 700px) { .about { grid-template-columns: minmax(0, 1fr); } .collage { order: -1; height: 400px; margin-inline: 0; overflow: hidden; } }
</style>
