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
      <p>{{ compare.slugs.length < 2 ? 'یکی دیگر هم انتخاب کن تا کنار هم ببینی.' : `${formatNumber(compare.slugs.length)} کالا انتخاب کرده‌ای.` }}</p>
      <UiButton v-if="compare.slugs.length > 1" to="/compare" tone="white">مقایسه کن</UiButton>
      <button type="button" class="link" @click="clear">پاک کردن</button>
    </aside>
  </Transition>
</template>

<style scoped>
.tray { position: fixed; z-index: 30; inset: auto 0 0; display: flex; align-items: center; gap: 18px; padding: 12px max(16px, (100% - 1300px) / 2, 4vw); background: var(--ink); color: #fff; }
ul { display: flex; gap: 8px; }
li { position: relative; width: 60px; height: 60px; padding: 5px; border-radius: var(--round-s); background: #fff; }
li button { position: absolute; top: -10px; left: -10px; width: 26px; height: 26px; display: grid; place-items: center; border-radius: var(--round-control); background: var(--accent); color: var(--ink); }
li button::after { content: ''; position: absolute; inset: -9px; }
p { margin-inline-end: auto; font-size: var(--size-m); }
.link { --link: currentColor; margin-inline: 0; font-size: var(--size-s); }
.tray-enter-active, .tray-leave-active { transition: transform 0.25s; }
.tray-enter-from, .tray-leave-to { transform: translateY(100%); }
@media (max-width: 640px) { .tray { gap: 10px 12px; flex-wrap: wrap; } ul { flex: 1; } li { width: var(--control); height: var(--control); } p { order: 3; flex-basis: 100%; font-size: var(--size-s); } }
</style>
