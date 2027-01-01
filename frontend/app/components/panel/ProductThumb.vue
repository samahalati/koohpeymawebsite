<script setup lang="ts">
const { size = 56 } = defineProps<{ image?: string | null, size?: number }>()
</script>

<template>
  <img v-if="image" :src="assetUrl(image)" alt="" loading="lazy" decoding="async" :style="{ '--size': size }"><span v-else :style="{ '--size': size }" />
</template>

<style scoped>
img, span { flex: none; width: max(40px, var(--size) * var(--u)); height: max(40px, var(--size) * var(--u)); padding: 4px; border-radius: var(--round-s); background: var(--white); object-fit: contain; }
</style>
