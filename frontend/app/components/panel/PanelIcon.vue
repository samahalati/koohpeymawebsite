<script setup lang="ts">
import { PANEL_ICONS, type PanelIconName } from '~/utils/panel-icons'

/** The sign of a section or a figure, always beside its name. `--icon-fill` recolours the flat layer. */
const { name, size = 26 } = defineProps<{ name: PanelIconName, size?: number }>()
</script>

<template>
  <svg class="sign" viewBox="0 0 256 256" :style="{ '--size': size }" aria-hidden="true"><path class="fill" :d="PANEL_ICONS[name].fill" /><path :d="PANEL_ICONS[name].line" /></svg>
</template>

<style scoped>
.sign { width: calc(var(--size) * var(--f)); height: calc(var(--size) * var(--f)); flex: none; fill: currentColor; }
.fill { fill: var(--icon-fill, var(--accent)); }
</style>
