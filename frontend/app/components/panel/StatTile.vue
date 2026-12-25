<script setup lang="ts">
import { ArrowDown, ArrowUp } from '@lucide/vue'
import type { Compared } from '~/types/panel'

/** One number of the period, next to the same number of the period before it. */
const { figure } = defineProps<{ label: string, figure: Compared, days: number, unit?: string, large?: boolean }>()
const change = computed(() => (figure.previous ? Math.round((figure.value / figure.previous - 1) * 100) : null))
</script>

<template>
  <div class="tile" :class="{ large }">
    <h2>{{ label }}</h2>
    <p class="value">{{ formatShort(figure.value) }} <small v-if="unit">{{ unit }}</small></p>
    <p class="change">
      <template v-if="change === null">{{ formatNumber(days) }} روز قبل: صفر</template>
      <template v-else>
        <b :class="{ down: change < 0 }"><component :is="change < 0 ? ArrowDown : ArrowUp" v-if="change" :size="15" aria-hidden="true" />{{ change ? `${formatNumber(Math.abs(change))}٪ ${change < 0 ? 'کمتر' : 'بیشتر'}` : 'بدون تغییر' }}</b>
        <span>از {{ formatNumber(days) }} روز قبل</span>
      </template>
    </p>
  </div>
</template>

<style scoped>
.tile { display: grid; align-content: center; gap: 2px; padding: 18px 22px; border-radius: 22px; background: #fff; }
h2 { font: 400 14px/1.8 var(--text); color: var(--muted); }
.value { font: 700 27px/1.4 var(--text); }
small { font-size: 14px; font-weight: 400; color: var(--muted); }
.change { display: flex; align-items: center; gap: 5px; font-size: 13px; color: var(--muted); }
b { display: inline-flex; align-items: center; gap: 3px; color: var(--brand); font-weight: 700; }
b.down { color: var(--danger); }
.large { padding: 0; background: none; }
.large .value { font-size: clamp(38px, 4.4vw, 52px); line-height: 1.25; }
.large small { font-size: 17px; }
</style>
