<script setup lang="ts">
import type { PanelIconName } from '~/utils/panel-icons'

/** A block of one flat colour. The colour tells the blocks of a page apart, so they need no lines or shadows. */
const { tone = 'surface' } = defineProps<{ title?: string, icon?: PanelIconName, hint?: string, tone?: 'surface' | 'tint' | 'plain' }>()
</script>

<template>
  <section class="card" :class="tone">
    <header v-if="title">
      <div><h2><PanelIcon v-if="icon" :name="icon" :size="22" />{{ title }}</h2><p v-if="hint">{{ hint }}</p></div>
      <slot name="tools" />
    </header>
    <slot />
  </section>
</template>

<style scoped>
.card { min-width: 0; padding: calc(16 * var(--f)) max(10px, 18 * var(--u)) max(12px, 18 * var(--u)); border-radius: var(--round-l); }
.surface { background: var(--surface); }
.tint { background: var(--tint); }
.plain { border: 1px solid var(--line); }
header { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0 12px; margin-bottom: 10px; }
h2 { display: flex; align-items: center; gap: 8px; }
p { font-size: var(--size-s); }
p { color: var(--muted); }
</style>
