<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'

defineProps<{ title: string, text?: string, back?: { to: string, label: string } }>()
</script>

<template>
  <header>
    <NuxtLink v-if="back" :to="back.to" class="back"><ArrowRight :size="16" aria-hidden="true" />{{ back.label }}</NuxtLink>
    <div class="row">
      <h1>{{ title }}</h1>
      <div class="tools"><slot /></div>
    </div>
    <p v-if="text">{{ text }}</p>
  </header>
</template>

<style scoped>
header { margin-bottom: 24px; }
.back { display: inline-flex; align-items: center; gap: 8px; min-height: 32px; font-size: 14px; color: var(--muted); }
.back:hover { color: var(--brand); }
.row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 20px; }
h1 { font-size: clamp(23px, 2.4vw, 30px); }
p { color: var(--muted); }
.tools { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
</style>
