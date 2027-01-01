<script setup lang="ts">
defineProps<{ label: string, hint?: string }>()
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <label class="switch">
    <input v-model="model" type="checkbox" role="switch">
    <i aria-hidden="true" />
    <span>{{ label }}<small v-if="hint">{{ hint }}</small></span>
  </label>
</template>

<style scoped>
.switch { position: relative; display: flex; align-items: center; gap: 12px; min-height: 44px; font-weight: 600; font-size: var(--size-m); cursor: pointer; }
input { position: absolute; opacity: 0; inset: 0; width: 100%; height: 100%; margin: 0; cursor: pointer; }
i { flex: none; width: 48px; height: 28px; padding: 4px; border-radius: 99px; background: var(--edge-field); transition: background 0.2s; }
i::before { content: ''; display: block; width: 22px; height: 22px; border-radius: 50%; background: var(--white); transition: translate 0.2s; }
input:checked + i { background: var(--brand); }
input:checked + i::before { translate: -20px; }
input:focus-visible + i { outline: var(--frame); outline-offset: 3px; }
small { display: block; font-weight: 400; font-size: var(--size-s); line-height: 1.7; color: var(--muted); }
</style>
