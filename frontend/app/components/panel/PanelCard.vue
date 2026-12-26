<script setup lang="ts">
import type { PanelIconName } from '~/utils/panel-icons'

/** A block of one flat colour. The colour tells the blocks of a page apart, so they need no lines or shadows. */
const { tone = 'surface' } = defineProps<{ title?: string, icon?: PanelIconName, hint?: string, tone?: 'surface' | 'tint' | 'accent' | 'ink' }>()
</script>

<template>
  <section class="card" :class="[tone, { 'on-dark': tone === 'ink' }]">
    <header v-if="title">
      <div><h2><PanelIcon v-if="icon" :name="icon" :size="30" />{{ title }}</h2><p v-if="hint">{{ hint }}</p></div>
      <slot name="tools" />
    </header>
    <slot />
  </section>
</template>

<style scoped>
.card { min-width: 0; padding: calc(22 * var(--f)) max(12px, 24 * var(--u)) max(14px, 24 * var(--u)); border-radius: var(--round-l); }
.surface { background: var(--surface); }
.tint { background: var(--tint); }
.accent { background: var(--accent); --icon-fill: #fff; --link: currentColor; }
.ink { background: var(--ink); --link: currentColor; color: #fff; }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0 12px; margin-bottom: calc(14 * var(--f)); }
h2 { display: flex; align-items: center; gap: 10px; }
p { font-size: var(--size-s); }
.surface p, .tint p { color: var(--muted); }
</style>
