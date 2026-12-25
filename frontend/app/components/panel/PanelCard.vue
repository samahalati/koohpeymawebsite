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
.card { min-width: 0; padding: clamp(18px, 2vw, 26px); border-radius: 22px; background: #fff; }
header { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 18px; }
h2 { font-size: 17px; }
p { font-size: 14px; color: var(--muted); }
</style>
