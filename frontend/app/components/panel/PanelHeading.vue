<script setup lang="ts">
/** `pinned` keeps the title and its buttons in reach while a long form is filled in. */
defineProps<{ title: string, text?: string, back?: { to: string, label: string }, pinned?: boolean }>()
</script>

<template>
  <header :class="{ pinned }">
    <NuxtLink v-if="back" :to="back.to" class="back"><UiIcon name="back" :size="16" />{{ back.label }}</NuxtLink>
    <div class="row">
      <h1>{{ title }}</h1>
      <div class="tools"><slot /></div>
    </div>
    <p v-if="text">{{ text }}</p>
  </header>
</template>

<style scoped>
header { margin-bottom: 20px; }
.pinned { position: sticky; z-index: 6; top: var(--bar); margin-bottom: 14px; padding-block: 10px 12px; background: var(--paper); }
.back { display: inline-flex; align-items: center; gap: 8px; min-height: 32px; font-size: var(--size-s); color: var(--muted); }
@media (hover: hover) { .back:hover { color: var(--brand); } }
.row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 20px; }
h1 { font-size: var(--size-xl); }
.pinned h1 { font-size: var(--size-xl); }
@media (max-width: 640px) {
  .pinned .row { flex-wrap: nowrap; }
  .pinned h1 { font-size: var(--size-l); }
  .pinned .tools { flex: none; }
  .pinned .tools :deep(a) { display: none; }
}
p { color: var(--muted); }
.tools { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
</style>
