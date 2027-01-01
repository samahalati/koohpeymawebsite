<script setup lang="ts">
import type { OrderStatus } from '~/types/shop'

defineProps<{ status: OrderStatus, label: string }>()
</script>

<template>
  <span class="status" :class="status">{{ label }}</span>
</template>

<style scoped>
.status { padding: 2px 8px; border-radius: var(--round-s); background: var(--white); font-size: var(--size-s); font-weight: 700; white-space: nowrap; color: var(--ink); }
.paid { background: var(--accent-tint); color: var(--accent-ink); }
.shipped { background: var(--tint-deep); }
.delivered { color: var(--muted); }
.cancelled { background: var(--danger-tint); color: var(--danger); }
</style>
