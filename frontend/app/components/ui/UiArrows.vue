<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue'

defineProps<{ atStart?: boolean, atEnd?: boolean }>()
defineEmits<{ previous: [], next: [] }>()
</script>

<template>
  <div class="arrows">
    <button type="button" aria-label="قبلی" :disabled="atStart" @click="$emit('previous')"><ChevronRight :size="20" /></button>
    <button type="button" aria-label="بعدی" :disabled="atEnd" @click="$emit('next')"><ChevronLeft :size="20" /></button>
  </div>
</template>

<style scoped>
.arrows { display: inline-flex; border-radius: 99px; background: var(--surface); }
button { width: 46px; height: 46px; display: grid; place-items: center; border-radius: 99px; transition: background 0.2s; }
button:hover:enabled { background: var(--accent); }
</style>
