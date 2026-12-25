<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

const { products } = defineProps<{ products: (ProductCard | undefined)[] }>()
const PHOTOS = [
  { slug: 'sunset_camp', alt: 'چادر روشن زیر درخت‌ها، هنگام غروب' },
  { slug: 'snow_camp', alt: 'چادر نارنجی میان سنگ‌ها و کوه‌های برفی' },
  { slug: 'coast_camp', alt: 'چادر کنار ساحل، زیر آسمان باز' },
]
const scenes = computed(() => PHOTOS.map((photo, i) => ({ ...photo, product: products[i] })))
</script>

<template>
  <section class="section scenes" aria-label="در طبیعت">
    <UiCarousel :items="scenes" label="عکس‌های کمپ">
      <template #default="{ item }">
        <figure>
          <img :src="assetUrl(`/scenes/${item.slug}.webp`)" :alt="item.alt" loading="lazy">
          <figcaption v-if="item.product"><ProductMini :product="item.product" /></figcaption>
        </figure>
      </template>
    </UiCarousel>
  </section>
</template>

<style scoped>
.scenes > ul { --item: min(84vw, 560px); --item-gap: 24px; padding-inline: calc((100vw - min(1300px, 100vw - 2 * clamp(16px, 4vw, 56px))) / 2); }
.scenes { overflow: hidden; }
figure { position: relative; height: 330px; border-radius: var(--round-l); overflow: hidden; }
figure > img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1); }
figure:hover > img { transform: scale(1.05); }
figcaption { position: absolute; left: 20px; bottom: 20px; width: min(280px, 100% - 40px); }
</style>
