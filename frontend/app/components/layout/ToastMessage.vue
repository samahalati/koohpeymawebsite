<script setup lang="ts">
const toast = useToastStore()
</script>

<template>
  <div class="toast" role="status"><Transition><p v-if="toast.message" :key="toast.message">{{ toast.message }}</p></Transition></div>
</template>

<style scoped>
.toast { position: fixed; z-index: 40; inset: auto auto var(--toast-bottom, 104px) 24px; max-width: calc(100% - 48px); display: grid; justify-items: end; pointer-events: none; }
p { grid-area: 1 / 1; padding: 12px 24px; border-radius: var(--round-l); background: var(--ink); color: var(--white); font-size: var(--size-m); }
.v-enter-active, .v-leave-active { transition: opacity 0.25s var(--ease-out), transform 0.25s var(--ease-out); }
.v-enter-from, .v-leave-to { opacity: 0; transform: translateY(8px); }
</style>
