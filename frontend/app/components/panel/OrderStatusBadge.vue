<script setup lang="ts">
import type { OrderStatus } from '~/types/shop'

/** The word says it; colour only marks what is waiting for the shop and what went wrong. */
defineProps<{ status: OrderStatus, label: string }>()
</script>

<template>
  <span :class="status">{{ label }}</span>
</template>

<style scoped>
span { color: var(--muted); white-space: nowrap; }
.paid { color: var(--accent-ink); font-weight: 700; }
.shipped { color: var(--ink); }
.cancelled { color: var(--danger); text-decoration: line-through; }
</style>
