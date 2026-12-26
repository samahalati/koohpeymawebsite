<script setup lang="ts">
/** The one search field of the shop and the panel. The cross is there only when there is something to clear. */
defineProps<{ label: string, hint?: string }>()
const emit = defineEmits<{ type: [text: string] }>()
const text = defineModel<string>({ required: true })
const input = useTemplateRef<HTMLInputElement>('input')

function clear() {
  text.value = ''
  emit('type', '')
  input.value?.focus()
}
</script>

<template>
  <div class="search">
    <UiIcon name="search" :size="18" />
    <input ref="input" v-model="text" type="search" :aria-label="label" :placeholder="hint ?? label" autocomplete="off" enterkeyhint="search" @input="emit('type', text)">
    <button v-if="text" type="button" aria-label="پاک کردن جستجو" @click="clear"><UiIcon name="close" :size="14" /></button>
  </div>
</template>

<style scoped>
.search { display: flex; align-items: center; gap: 8px; min-width: 0; height: var(--control); padding-inline: 14px 4px; border: 1px solid var(--line); border-radius: var(--round-control); background: var(--surface); color: var(--muted); }
.search:focus-within { border-color: var(--brand); background: var(--paper); }
input { flex: 1; min-width: 0; height: 100%; padding: 0; border: 0; background: none; outline: 0; color: var(--ink); font-size: var(--size-m); text-overflow: ellipsis; }
input::placeholder { color: var(--muted); opacity: 1; }
input::-webkit-search-cancel-button { display: none; }
button { flex: none; width: 32px; height: 32px; display: grid; place-items: center; border-radius: var(--round-control); }
@media (hover: hover) { button:hover { background: var(--tint); } }
</style>
