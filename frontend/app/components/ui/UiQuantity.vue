<script setup lang="ts">
import { Minus, Plus, Trash2 } from '@lucide/vue'

const { value, max, name, removable = false } = defineProps<{ value: number, max: number, name: string, removable?: boolean }>()
defineEmits<{ change: [quantity: number] }>()
const isLast = computed(() => value <= 1)
</script>

<template>
  <div class="amount" role="group" :aria-label="`تعداد ${name}`">
    <button type="button" :disabled="value >= max" :aria-label="`یکی بیشتر از ${name}`" @click="$emit('change', value + 1)"><Plus :size="18" /></button>
    <span aria-live="polite">{{ formatNumber(value) }}</span>
    <button type="button" :disabled="isLast && !removable" :aria-label="isLast && removable ? `برداشتن ${name}` : `یکی کمتر از ${name}`" @click="$emit('change', value - 1)">
      <Trash2 v-if="isLast && removable" :size="18" /><Minus v-else :size="18" />
    </button>
  </div>
</template>

<style scoped>
.amount { display: inline-flex; align-items: center; justify-self: start; border-radius: 99px; background: var(--surface); }
span { min-width: 26px; text-align: center; font-weight: 700; }
button { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 50%; }
button:hover:enabled { background: var(--tint); }
</style>
