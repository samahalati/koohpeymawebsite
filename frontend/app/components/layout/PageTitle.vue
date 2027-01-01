<script setup lang="ts">
const { title } = defineProps<{ title: string, text?: string }>()
useHead({ title: () => `${title} | سامیت تریل` })
</script>

<template>
  <header class="title">
    <h1>{{ title }}</h1>
    <p v-if="text">{{ text }}</p>
    <slot />
  </header>
</template>

<style scoped>
.title { padding-block: clamp(12px, 2vw, 28px) clamp(12px, 1.5vw, 20px); }
h1 { font-size: var(--size-title); }
p { margin-top: 4px; color: var(--muted); max-width: 62ch; }
</style>
