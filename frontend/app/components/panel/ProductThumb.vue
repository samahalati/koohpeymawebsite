<script setup lang="ts">
const { size = 56 } = defineProps<{ image?: string | null, size?: number }>()
</script>

<template>
  <img v-if="image" :src="assetUrl(image)" alt="" loading="lazy" decoding="async" :style="{ width: `${size}px`, height: `${size}px` }"><span v-else :style="{ width: `${size}px`, height: `${size}px` }" />
</template>

<style scoped>
img, span { flex: none; padding: 5px; border-radius: var(--round-s); background: #fff; object-fit: contain; }
</style>
