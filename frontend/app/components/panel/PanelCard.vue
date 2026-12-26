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
.card { min-width: 0; padding: 22px 24px 24px; border-radius: var(--round-m); }
.surface { background: var(--surface); }
.tint { background: var(--tint); }
.accent { background: var(--accent); --icon-fill: #fff; }
.ink { background: var(--ink); color: #fff; }
header { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
header :deep(a) { font-weight: 700; white-space: nowrap; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 6px; }
h2 { display: flex; align-items: center; gap: 10px; }
p { font-size: 14px; }
.surface p, .tint p { color: var(--muted); }
@media (max-width: 560px) { .card { padding: 18px 16px; } }
</style>
