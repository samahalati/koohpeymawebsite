<script setup lang="ts">
import { Check, CircleDollarSign, Clock, Truck, X } from '@lucide/vue'
import type { OrderStatus } from '~/types/shop'

defineProps<{ status: OrderStatus, label: string }>()
const ICONS = { pending: Clock, paid: CircleDollarSign, shipped: Truck, delivered: Check, cancelled: X }
</script>

<template>
  <span class="status" :class="status"><component :is="ICONS[status]" :size="15" aria-hidden="true" />{{ label }}</span>
</template>

<style scoped>
.status { display: inline-flex; align-items: center; gap: 7px; padding: 3px 12px 3px 14px; border-radius: 99px; background: var(--surface); font-size: 13px; font-weight: 600; white-space: nowrap; }
.pending { color: var(--muted); }
.paid { background: var(--accent-tint); color: var(--accent-ink); }
.shipped { background: var(--tint); color: var(--brand-deep); }
.delivered { color: var(--brand-deep); }
.cancelled { background: var(--danger-tint); color: var(--danger); }
</style>
