<script setup lang="ts">
import { FILLED, GEAR, ICONS, type IconName } from '~/utils/icons'

/** Decoration beside a text, or named by its button. `filled` shows that something is switched on. */
const { name, size = 22, filled = false } = defineProps<{ name: IconName, size?: number, filled?: boolean }>()
const path = computed(() => (name in GEAR ? GEAR[name as keyof typeof GEAR] : (filled && FILLED[name as keyof typeof ICONS]) || ICONS[name as keyof typeof ICONS]))
</script>

<template>
  <svg class="icon" :viewBox="name in GEAR ? '0 0 512 512' : '0 0 256 256'" :style="{ '--size': size }" aria-hidden="true"><path :d="path" /></svg>
</template>

<style scoped>
/* a sign follows the type beside it */
.icon { width: calc(var(--size) * var(--f)); height: calc(var(--size) * var(--f)); flex: none; fill: currentColor; }
</style>
