<script setup lang="ts">
/** The line above every list: its filters at the start, how many were found and the order at the end. */
defineProps<{ count?: string, isFiltered: boolean }>()
defineEmits<{ clear: [] }>()
</script>

<template>
  <div class="filters">
    <slot />
    <button v-if="isFiltered" type="button" class="link" @click="$emit('clear')">پاک کردن</button>
    <p role="status">{{ count }}</p>
    <slot name="end" />
  </div>
</template>

<style scoped>
.filters { display: flex; flex-wrap: wrap; align-items: center; gap: 8px max(5px, 8 * var(--u)); margin-bottom: 16px; }
.link { margin-inline: 0; padding-inline: 8px; font-size: var(--size-s); }
p { margin-inline-start: auto; padding-inline: 4px; font-size: var(--size-s); color: var(--muted); white-space: nowrap; }
</style>
