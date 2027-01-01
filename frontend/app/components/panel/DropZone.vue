<script setup lang="ts">
/** A button that opens the file picker and also takes files that are dropped on it. */
const { accept, multiple = false } = defineProps<{ title: string, hint?: string, accept: string, multiple?: boolean, disabled?: boolean }>()
const emit = defineEmits<{ files: [files: File[]] }>()
const input = useTemplateRef<HTMLInputElement>('input'), isOver = ref(false)

function take(files: FileList | null | undefined) {
  isOver.value = false
  const chosen = [...files ?? []].slice(0, multiple ? undefined : 1)
  if (chosen.length) emit('files', chosen)
  // so the same file can be chosen again
  if (input.value) input.value.value = ''
}
</script>

<template>
  <button type="button" class="drop" :class="{ over: isOver }" :disabled="disabled" @click="input?.click()" @dragover.prevent="isOver = true" @dragleave="isOver = false" @drop.prevent="take($event.dataTransfer?.files)">
    <UiIcon name="upload" :size="24" />
    <b>{{ title }}</b>
    <small v-if="hint">{{ hint }}</small>
    <input ref="input" type="file" :accept="accept" :multiple="multiple" tabindex="-1" aria-hidden="true" @click.stop @change="take(($event.target as HTMLInputElement).files)">
  </button>
</template>

<style scoped>
.drop { display: grid; place-content: center; justify-items: center; gap: 4px; min-height: 148px; width: 100%; padding: 16px; border: 1.5px dashed var(--edge-field); border-radius: var(--round-s); background: var(--surface); text-align: center; transition: background 0.2s, border-color 0.2s; }
.over { border-color: var(--brand); background: var(--tint); }
@media (hover: hover) { .drop:hover:enabled { border-color: var(--brand); background: var(--tint); } }
svg { color: var(--brand); }
b { font-size: var(--size-m); font-weight: 600; }
small { font-size: var(--size-s); line-height: 1.7; color: var(--muted); max-width: 46ch; }
input { display: none; }
</style>
