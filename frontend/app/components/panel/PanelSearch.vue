<script setup lang="ts">
import { Search } from '@lucide/vue'

const { value } = defineProps<{ value?: string, label: string }>()
const emit = defineEmits<{ search: [text: string] }>()
const text = ref(value ?? '')
let timer: ReturnType<typeof setTimeout> | undefined

function type() {
  clearTimeout(timer)
  timer = setTimeout(() => emit('search', text.value.trim()), 300)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <label class="search">
    <Search :size="18" aria-hidden="true" />
    <span class="visually-hidden">{{ label }}</span>
    <input v-model="text" type="search" :placeholder="label" @input="type">
  </label>
</template>

<style scoped>
.search { display: flex; align-items: center; gap: 10px; flex: 1 1 240px; max-width: 360px; min-height: 48px; padding-inline: 16px; border-radius: 99px; background: #fff; color: var(--muted); }
.search:focus-within { outline: 3px solid var(--brand); }
input { flex: 1; min-width: 0; border: 0; background: none; outline: 0; color: var(--ink); font-size: 15px; }
</style>
