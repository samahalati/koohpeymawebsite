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
.title { padding-block: clamp(24px, 4vw, 52px) clamp(20px, 2.6vw, 34px); }
h1 { font-size: clamp(27px, 3.2vw, 42px); }
p { margin-top: 4px; color: var(--muted); max-width: 62ch; }
</style>
