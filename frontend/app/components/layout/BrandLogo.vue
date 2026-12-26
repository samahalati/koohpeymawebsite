<template>
  <NuxtLink to="/" class="brand">
    <img :src="assetUrl('/brand/logo.webp')" alt="Camping Store" width="448" height="239">
  </NuxtLink>
</template>

<style scoped>
.brand { flex: none; display: inline-flex; }
img { width: auto; height: var(--logo, clamp(36px, 26.4px + 2.46vw, 60px)); }
</style>
