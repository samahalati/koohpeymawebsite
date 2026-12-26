<template>
  <NuxtLink to="/" class="brand">
    <b>سامیت تریل</b>
    <svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
      <path d="M14 2h20l12 12v20L34 46H14L2 34V14z" fill="currentColor" />
      <path d="M7 36 20 13l6 9.600L29.500 18 41 36z" fill="var(--logo-peak, #fff)" />
      <path d="m20 13 5 8-3.500 3-3-2.500-3.600 2.600z" fill="var(--accent)" />
    </svg>
  </NuxtLink>
</template>

<style scoped>
.brand { display: inline-flex; align-items: center; gap: 10px; white-space: nowrap; }
b { font: 700 19px/1.5 var(--display); }
</style>
