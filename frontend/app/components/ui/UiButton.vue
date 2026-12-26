<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'

const { to, href, tone = 'ink', arrow = false, type = 'button' } = defineProps<{
  to?: string
  href?: string
  tone?: 'ink' | 'white' | 'brand' | 'accent' | 'quiet'
  arrow?: boolean
  type?: 'button' | 'submit'
}>()
const link = resolveComponent('NuxtLink')
const tag = computed(() => (to ? link : href ? 'a' : 'button'))
const attributes = computed(() => (to ? { to } : href ? { href } : { type }))
</script>

<template>
  <component :is="tag" v-bind="attributes" class="button" :class="tone">
    <slot />
    <ArrowLeft v-if="arrow" :size="18" aria-hidden="true" />
  </component>
</template>

<style scoped>
.button {
  display: inline-flex; align-items: center; justify-content: center; gap: 12px;
  min-height: var(--control, 50px); padding: 6px 26px; border-radius: var(--round-control);
  font-weight: 600; font-size: 15px; white-space: nowrap; transition: background 0.2s, color 0.2s;
}
.button svg { transition: transform 0.25s; }
.button:hover svg { transform: translateX(-5px); }
.ink { background: var(--ink); color: #fff; }
.ink:hover { background: var(--brand); }
.white { background: #fff; color: var(--ink); }
.white:hover { background: var(--accent); }
.brand { background: var(--brand); color: #fff; }
.brand:hover { background: var(--ink); }
.accent { background: var(--accent); color: var(--ink); }
.accent:hover { background: #fff; }
.quiet { padding-inline: 8px; }
.quiet:hover { color: var(--brand); }
</style>
