<template>
  <NuxtLink to="/" class="brand">
    <img :src="assetUrl('/brand/logo.webp')" alt="Camping Store" width="448" height="239">
  </NuxtLink>
</template>

<style scoped>
.brand { flex: none; display: inline-flex; }
img { width: auto; height: var(--logo, clamp(34px, 28.4px + 1.435vw, 48px)); }
</style>
