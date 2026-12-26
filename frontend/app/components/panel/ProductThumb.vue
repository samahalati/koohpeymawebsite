<script setup lang="ts">
defineProps<{ image: string | null }>()
</script>

<template>
  <img v-if="image" :src="assetUrl(image)" alt="" loading="lazy" decoding="async"><span v-else />
</template>

<style scoped>
img, span { flex: none; width: 36px; height: 36px; padding: 2px; border-radius: 4px; background: var(--surface); object-fit: contain; }
</style>
