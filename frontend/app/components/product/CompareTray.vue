<script setup lang="ts">
/** What has been picked for comparison, in a strip along the foot of every page until the table is opened. */
const { $shop } = useNuxtApp(), compare = useCompareStore(), route = useRoute()
const { data: products } = useListedProducts('compare-tray', () => compare.slugs, async slugs => (await $shop.products({ slugs: slugs.join(), page_size: compare.limit })).results)
const isShown = computed(() => compare.slugs.length > 0 && !/^\/(compare|checkout|pay|login|account)/.test(route.path))
const clear = () => [...compare.slugs].forEach(compare.toggle)
</script>

<template>
  <Transition name="tray">
    <aside v-if="isShown" class="tray on-dark" aria-label="کالاهای انتخاب‌شده برای مقایسه">
      <ul>
        <li v-for="product in products" :key="product.slug">
          <ProductPicture :image="product.images[0]" :alt="product.name" />
          <button type="button" :aria-label="`برداشتن ${product.name} از مقایسه`" @click="compare.toggle(product.slug)"><UiIcon name="close" :size="14" /></button>
        </li>
      </ul>
      <p>{{ compare.slugs.length < 2 ? 'یکی دیگر هم انتخاب کن تا کنار هم ببینی.' : `${formatNumber(compare.slugs.length)} کالا` }}</p>
      <UiButton v-if="compare.slugs.length > 1" to="/compare" tone="white">مقایسه کن</UiButton>
      <button type="button" class="link" @click="clear">پاک کردن</button>
    </aside>
  </Transition>
</template>

<style scoped>
/* the strip is fixed, so the page keeps its height free below: the last lines can be scrolled above it, and a focused control never hides behind it */
:global(html:has(.tray)) { --tray: calc(24 * var(--f) + max(var(--control), 38px, 60 * var(--u))); scroll-padding-bottom: var(--tray); }
:global(body:has(.tray)) { padding-bottom: var(--tray); }
.tray { position: fixed; z-index: 30; inset: auto 0 0; display: flex; align-items: center; gap: max(8px, 16 * var(--u)); padding: calc(12 * var(--f)) max(12px, (100% - 1300px) / 2, 4vw); background: var(--ink); color: var(--white); }
/* as tall as the photos from the start, so the strip does not grow when they arrive */
ul { display: flex; gap: 8px; min-height: max(38px, 60 * var(--u)); margin-inline-end: 4px; }
li { position: relative; width: max(38px, 60 * var(--u)); height: max(38px, 60 * var(--u)); padding: 4px; border-radius: var(--round-s); background: var(--white); }
li button { position: absolute; top: -8px; left: -8px; width: max(20px, 26 * var(--u)); height: max(20px, 26 * var(--u)); display: grid; place-items: center; border-radius: var(--round-control); background: var(--accent); color: var(--on-accent); }
li button::after { content: ''; position: absolute; inset: -5px; }
p { min-width: 0; margin-inline-end: auto; font-size: var(--size-s); line-height: 1.6; }
.link { --link: currentColor; margin-inline: 0; font-size: var(--size-s); }
/* the photos beside the button say how many there are */
@media (max-width: 420px) { ul { gap: 4px; min-height: 30px; margin: 0 0 0 auto; } li { width: 30px; height: 30px; padding: 4px; } .button { padding-inline: 8px; } .link { padding-inline: 4px; } p:has(+ .button) { display: none; } }
.tray-enter-active, .tray-leave-active { transition: transform 0.25s var(--ease-drawer); }
.tray-enter-from, .tray-leave-to { transform: translateY(100%); }
</style>
