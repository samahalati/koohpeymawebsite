<script setup lang="ts">
import type { OrderStatus } from '~/types/shop'

defineProps<{ status: OrderStatus, label: string }>()
</script>

<template>
  <span class="status" :class="status">{{ label }}</span>
</template>

<style scoped>
.status { padding: 2px 8px; border-radius: var(--round-s); background: #fff; font-size: var(--size-s); font-weight: 700; white-space: nowrap; color: var(--ink); }
.paid { background: var(--accent); }
.shipped { background: var(--brand); color: #fff; }
.delivered { background: var(--tint); }
.cancelled { background: var(--danger-tint); color: var(--danger); }
</style>
