<script setup lang="ts">
defineProps<{ title: string, more?: string }>()
</script>

<template>
  <header class="heading">
    <h2>{{ title }}</h2>
    <NuxtLink v-if="more" class="link" :to="more" :aria-label="`همهٔ ${title}`">همه</NuxtLink>
  </header>
</template>

<style scoped>
.heading { display: flex; align-items: baseline; justify-content: space-between; gap: 20px; margin-bottom: 20px; }
h2 { font-size: clamp(23px, 2.3vw, 32px); font-weight: 700; }
</style>
