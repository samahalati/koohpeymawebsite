<script setup lang="ts">
import type { ProductOption } from '~/types/shop'

defineProps<{ colors: readonly ProductOption[] }>()
const chosen = defineModel<string>({ required: true })
</script>

<template>
  <div class="swatches" role="group" aria-label="رنگ">
    <button v-for="{ label, swatch, in_stock } in colors" :key="label" type="button" :aria-pressed="label === chosen" :disabled="!in_stock" :aria-label="in_stock ? label : `${label}، ناموجود`" :title="label" @click="chosen = label">
      <i :style="{ background: swatch || 'var(--muted)' }" />
    </button>
  </div>
</template>

<style scoped>
.swatches { display: flex; flex-wrap: wrap; gap: 8px; }
button { width: var(--control); height: var(--control); padding: 4px; border: 2px solid transparent; border-radius: var(--round-control); }
i { display: block; height: 100%; border-radius: 50%; border: 1px solid rgb(from var(--ink) r g b / 0.16); }
[aria-pressed='true'] { border-color: currentColor; }
@media (hover: hover) { button:hover:enabled:not([aria-pressed='true']) { border-color: rgb(from currentColor r g b / 0.35); } }
</style>
