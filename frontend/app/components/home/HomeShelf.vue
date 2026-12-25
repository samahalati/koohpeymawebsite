<script setup lang="ts">
import type { FunctionalComponent } from 'vue'
import type { ProductCard } from '~/types/shop'

defineProps<{ title: string, subtitle: string, icon: FunctionalComponent, products: ProductCard[], more: string, snowy?: boolean }>()
const rail = useTemplateRef<{ atStart: boolean, atEnd: boolean, next: () => void, previous: () => void }>('rail')
</script>

<template>
  <section class="page section">
    <SectionHeading :title="title" :subtitle="subtitle" :icon="icon" :more="more">
      <UiArrows :at-start="rail?.atStart" :at-end="rail?.atEnd" @previous="rail?.previous()" @next="rail?.next()" />
    </SectionHeading>
    <div :class="{ snowy }" :style="snowy ? { backgroundImage: `url(${assetUrl('/scenes/snow_camp.webp')})` } : undefined">
      <UiCarousel ref="rail" :items="products" :label="`${title}، ${subtitle}`">
        <template #default="{ item }"><ProductCard :product="item" /></template>
      </UiCarousel>
    </div>
  </section>
</template>

<style scoped>
.section { scroll-margin-top: 110px; }
.snowy { position: relative; padding: 26px; border-radius: var(--round-l); background: center 20% / cover; isolation: isolate; overflow: hidden; }
.snowy::before { content: ''; position: absolute; inset: 0; z-index: -1; background: linear-gradient(rgb(from var(--tint) r g b / 0.35), rgb(from var(--tint) r g b / 0.85)); }
.snowy :deep(.card) { border-color: transparent; }
@media (max-width: 640px) { .snowy { padding: 16px; } }
</style>
