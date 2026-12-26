<script setup lang="ts">
const toast = useToastStore()
</script>

<template>
  <div class="toast" role="status"><Transition><p v-if="toast.message" :key="toast.message">{{ toast.message }}</p></Transition></div>
</template>

<style scoped>
.toast { position: fixed; z-index: 40; inset: auto 16px 112px; display: grid; justify-items: center; pointer-events: none; }
p { grid-area: 1 / 1; padding: 12px 24px; border-radius: var(--round-control); background: var(--ink); color: #fff; font-size: 15px; box-shadow: 0 14px 40px -12px rgb(from var(--ink) r g b / 0.6); }
.v-enter-active, .v-leave-active { transition: opacity 0.25s, transform 0.25s; }
.v-enter-from, .v-leave-to { opacity: 0; transform: translateY(16px); }
</style>
