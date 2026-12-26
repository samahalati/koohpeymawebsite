<script setup lang="ts">
import type { OrderStatus } from '~/types/shop'

defineProps<{ status: OrderStatus, label: string }>()
</script>

<template>
  <span class="status" :class="status">{{ label }}</span>
</template>

<style scoped>
.status { padding: 3px 10px; border-radius: 7px; background: #fff; font-size: 13px; font-weight: 700; white-space: nowrap; color: var(--ink); }
.paid { background: var(--accent); }
.shipped { background: var(--brand); color: #fff; }
.delivered { background: var(--tint); }
.cancelled { background: var(--danger-tint); color: var(--danger); }
</style>
