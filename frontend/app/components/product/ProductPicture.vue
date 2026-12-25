<script setup lang="ts">
import type { ProductImage } from '~/types/shop'

defineProps<{ image: ProductImage | undefined, alt: string }>()
</script>

<template>
  <img v-if="image" :src="assetUrl(image.url)" :alt="alt" :class="{ photo: !image.is_cutout }" loading="lazy" decoding="async">
</template>

<style scoped>
img { width: 100%; height: 100%; object-fit: contain; }
.photo { object-fit: cover; border-radius: var(--round-s); }
</style>
