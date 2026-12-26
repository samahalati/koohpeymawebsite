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
.heading { display: flex; align-items: baseline; justify-content: space-between; gap: 20px; margin-bottom: calc(20 * var(--f)); }
h2 { font-size: var(--size-title); font-weight: 700; }
</style>
