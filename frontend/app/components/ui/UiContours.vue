<template>
  <!-- the mask is set inline because a stylesheet would resolve the address against its own folder -->
  <div class="contours" :style="{ mask: `url(${assetUrl('/scenes/contours.webp')}) center / cover` }" aria-hidden="true" />
</template>

<style scoped>
.contours { position: absolute; inset: 0; z-index: -1; background: currentColor; opacity: var(--contours, 0.2); }
</style>
