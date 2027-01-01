<script setup lang="ts">
const main = useTemplateRef<HTMLElement>('main')
</script>

<template>
  <div>
    <a href="#main" class="skip" @click.prevent="main?.focus()">رفتن به محتوا</a>
    <SiteHeader />
    <main id="main" ref="main" tabindex="-1"><slot /></main>
    <SiteFooter />
    <CartDrawer />
    <CompareTray />
    <ToastMessage />
  </div>
</template>

<style scoped>
main { outline: 0; min-height: 60svh; }
.skip { position: fixed; z-index: 50; top: -80px; right: 16px; padding: 12px 20px; background: var(--ink); color: var(--white); border-radius: var(--round-l); }
.skip:focus { top: 12px; }
</style>
