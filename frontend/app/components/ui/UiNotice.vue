<script setup lang="ts">
import type { IconName } from '~/utils/icons'

/** An empty list, a failure or a finished step: says what happened and offers the way on. */
const { icon = 'summit' } = defineProps<{ title: string, text?: string, icon?: IconName }>()
</script>

<template>
  <div class="notice">
    <UiIcon :name="icon" :size="56" />
    <h2>{{ title }}</h2>
    <p v-if="text">{{ text }}</p>
    <div class="actions"><slot /></div>
  </div>
</template>

<style scoped>
.notice { display: grid; justify-items: center; gap: 10px; padding: clamp(40px, 6vw, 80px) 20px; border-radius: var(--round-l); background: var(--surface); text-align: center; }
h2 { font-size: clamp(21px, 2.2vw, 28px); }
p { color: var(--muted); max-width: 52ch; }
.actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 14px; }
.actions:empty { display: none; }
</style>
