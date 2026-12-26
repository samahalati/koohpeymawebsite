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
main { outline: 0; min-height: 60vh; }
.skip { position: fixed; z-index: 50; top: -80px; right: 16px; padding: 12px 22px; background: var(--ink); color: #fff; border-radius: var(--round-control); }
.skip:focus { top: 12px; }
</style>
