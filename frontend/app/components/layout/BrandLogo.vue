<template>
  <NuxtLink to="/" class="brand">
    <img :src="assetUrl('/brand/logo.webp')" alt="Camping Store" width="448" height="239">
  </NuxtLink>
</template>

<style scoped>
.brand { flex: none; display: inline-flex; }
img { width: auto; height: var(--logo, 60px); }
@media (max-width: 720px) { img { height: var(--logo, 52px); } }
</style>
