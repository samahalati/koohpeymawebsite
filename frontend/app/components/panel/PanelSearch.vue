<script setup lang="ts">
const { value } = defineProps<{ value?: string, label: string }>()
const emit = defineEmits<{ search: [text: string] }>()
const text = ref(toPersian(value ?? ''))
let timer: ReturnType<typeof setTimeout> | undefined

function type() {
  clearTimeout(timer)
  timer = setTimeout(() => emit('search', text.value.trim()), 300)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <label class="search">
    <UiIcon name="search" :size="18" />
    <span class="visually-hidden">{{ label }}</span>
    <input v-model="text" type="search" :placeholder="label" @input="type">
  </label>
</template>

<style scoped>
.search { display: flex; align-items: center; gap: 10px; flex: 1 1 240px; max-width: 360px; min-height: 44px; padding-inline: 12px; border: 1px solid var(--edge-field); background: var(--paper); border-radius: var(--round-control); color: var(--muted); }
.search:focus-within { border-color: var(--brand); box-shadow: 0 0 0 1px var(--brand); }
input { flex: 1; min-width: 0; border: 0; background: none; outline: 0; color: var(--ink); font-size: var(--size-m); }
</style>
