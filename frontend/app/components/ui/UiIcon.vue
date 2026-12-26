<script setup lang="ts">
import { ICON_STYLE, ICONS, type Drawing, type IconName } from '~/utils/icons'

/** Decoration beside a text, or named by its button. `filled` shows that something is switched on. */
const { name, size = 22, filled = false, kind = ICON_STYLE } = defineProps<{ name: IconName, size?: number, filled?: boolean, kind?: typeof ICON_STYLE }>()
const drawing = computed<Drawing>(() => ICONS[name])
const isSolid = computed(() => filled || kind === 'solid')
</script>

<template>
  <svg class="icon" :class="[kind, { solid: isSolid }]" viewBox="0 0 24 24" :width="size" :height="size" aria-hidden="true">
    <path v-if="drawing.body" class="body" :d="drawing.body" />
    <path v-if="drawing.mark" class="mark" :d="drawing.mark" />
    <path v-if="drawing.line" :d="drawing.line" />
    <path v-if="drawing.cut" class="cut" :d="drawing.cut" />
    <path v-if="drawing.body && !isSolid" :d="drawing.body" />
  </svg>
</template>

<style scoped>
.icon { flex: none; fill: none; stroke: currentColor; stroke-width: 1.7; overflow: visible; }
.body { stroke: none; }
.mark { fill: var(--icon-mark, var(--accent)); stroke: none; }
.line .mark { fill: none; stroke: currentColor; }
.solid .body { fill: currentColor; }
.solid .cut { stroke: var(--icon-cut, #fff); }
</style>
