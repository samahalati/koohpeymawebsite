<script setup lang="ts">
import type { IconName } from '~/utils/icons'

/** An empty list, a failure or a finished step: says what happened and offers the way on. `isPage` when it is all there is on the page. */
const { icon = 'campfire' } = defineProps<{ title: string, text?: string, icon?: IconName, isPage?: boolean }>()
</script>

<template>
  <div class="notice">
    <UiIcon :name="icon" :size="60" />
    <component :is="isPage ? 'h1' : 'h2'" class="title">{{ title }}</component>
    <p v-if="text">{{ text }}</p>
    <div class="actions"><slot /></div>
  </div>
</template>

<style scoped>
.notice { display: grid; justify-items: start; gap: 8px; padding-block: 24px clamp(40px, 6vw, 80px); }
.icon { color: var(--brand); }
.title { font-size: clamp(21px, 2.2vw, 28px); }
p { color: var(--muted); max-width: 52ch; }
.actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 14px; }
.page.notice { padding-top: clamp(40px, 6vw, 88px); }
.actions:empty { display: none; }
</style>
