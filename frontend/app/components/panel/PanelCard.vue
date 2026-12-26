<script setup lang="ts">
defineProps<{ title?: string, hint?: string }>()
</script>

<template>
  <section class="card">
    <header v-if="title">
      <div><h2>{{ title }}</h2><p v-if="hint">{{ hint }}</p></div>
      <slot name="tools" />
    </header>
    <slot />
  </section>
</template>

<style scoped>
/* parts of a page are told apart by a line and space, not by boxes */
.card { min-width: 0; }
header { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
p { font-size: 14px; color: var(--muted); }
</style>
