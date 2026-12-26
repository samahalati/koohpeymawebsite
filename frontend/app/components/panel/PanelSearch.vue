<script setup lang="ts">
/** The search of a list: it asks a moment after the last letter, and follows the address when the filters are cleared. */
const { value = '' } = defineProps<{ value?: string, label: string }>()
const emit = defineEmits<{ search: [text: string] }>()
const text = ref(toPersian(value))
let timer: ReturnType<typeof setTimeout> | undefined

watch(() => value, (now) => { if (toPersian(now) !== text.value.trim()) text.value = toPersian(now) })
function type() {
  clearTimeout(timer)
  timer = setTimeout(() => emit('search', text.value.trim()), 300)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <UiSearch v-model="text" :label="label" class="field" @type="type" />
</template>

<style scoped>
.field { flex: 0 1 330px; min-width: 190px; }
</style>
