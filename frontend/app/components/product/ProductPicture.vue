<script setup lang="ts">
import type { ProductImage } from '~/types/shop'

defineProps<{ image: ProductImage | undefined, alt: string }>()
</script>

<template>
  <img v-if="image" :src="assetUrl(image.url)" :alt="alt" :class="{ framed: !image.is_cutout }" loading="lazy" decoding="async">
</template>

<style scoped>
img { width: 100%; height: 100%; object-fit: contain; }
/* a photo that keeps its background is shown as a rounded square, as large as the cut-outs around it */
.framed { width: auto; max-width: 100%; aspect-ratio: 1; margin-inline: auto; object-fit: cover; border-radius: var(--round-s); }
</style>
