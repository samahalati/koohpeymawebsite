<script setup lang="ts">
/** An empty list, a failure or a finished step: says what happened and offers the way on. */
defineProps<{ title: string, text?: string }>()
</script>

<template>
  <div class="notice">
    <UiStar />
    <h2>{{ title }}</h2>
    <p v-if="text">{{ text }}</p>
    <div class="actions"><slot /></div>
  </div>
</template>

<style scoped>
.notice { display: grid; justify-items: center; gap: 10px; padding: clamp(48px, 8vw, 96px) 20px; text-align: center; }
.notice > svg { font-size: 44px; color: var(--accent); }
h2 { font-size: clamp(21px, 2.2vw, 28px); }
p { color: var(--muted); max-width: 52ch; }
.actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 14px; }
</style>
