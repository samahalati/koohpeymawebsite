<script setup lang="ts">
const { to, href, tone = 'ink', type = 'button' } = defineProps<{
  to?: string
  href?: string
  tone?: 'ink' | 'white' | 'brand' | 'accent' | 'outline'
  type?: 'button' | 'submit'
}>()
const link = resolveComponent('NuxtLink')
const tag = computed(() => (to ? link : href ? 'a' : 'button'))
const attributes = computed(() => (to ? { to } : href ? { href } : { type }))
</script>

<template>
  <component :is="tag" v-bind="attributes" class="button" :class="tone"><slot /></component>
</template>

<style scoped>
.button {
  display: inline-flex; align-items: center; justify-content: center; gap: 10px;
  min-height: var(--control); padding: 6px 24px; border-radius: var(--round-control);
  font-weight: 700; font-size: var(--size-m); white-space: nowrap; transition: background 0.15s, color 0.15s, border-color 0.15s, scale 0.12s;
}
.ink { background: var(--ink); color: #fff; }
.ink:hover { background: var(--brand); }
.white { background: #fff; color: var(--ink); }
.white:hover { background: var(--accent); }
.brand { background: var(--brand); color: #fff; }
.brand:hover { background: var(--ink); }
.accent { background: var(--accent); color: var(--ink); }
.accent:hover { background: #fff; }
.outline { border: 1px solid var(--edge-field); }
.outline:hover { border-color: var(--ink); background: var(--surface); }
</style>
