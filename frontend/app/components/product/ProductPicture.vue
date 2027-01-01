<script setup lang="ts">
import type { ProductImage } from '~/types/shop'

/** `eager`: the one large photo a page opens with. Every other waits until it is near the screen. */
defineProps<{ image: ProductImage | undefined, alt: string, eager?: boolean }>()
</script>

<template>
  <img v-if="image" :src="assetUrl(image.url)" :alt="alt" :class="{ framed: !image.is_cutout }" :loading="eager ? 'eager' : 'lazy'" :fetchpriority="eager ? 'high' : undefined" decoding="async">
</template>

<style scoped>
img { width: 100%; height: 100%; object-fit: contain; }
/* a photo that keeps its background is shown as a rounded square, as large as the cut-outs around it */
.framed { width: auto; max-width: 100%; aspect-ratio: 1; margin-inline: auto; object-fit: cover; border-radius: var(--round-s); }
</style>
