<script setup lang="ts">
/** One picture that can only be replaced, such as the cover of an article. */
defineProps<{ label: string, hint?: string, error?: string, round?: boolean }>()
const url = defineModel<string>('url', { required: true })
const file = defineModel<File | undefined>('file')

function take([chosen]: File[]) {
  file.value = chosen
  url.value = localUrl(chosen!)
}
</script>

<template>
  <div class="cover" :class="{ round }">
    <b>{{ label }}</b>
    <img v-if="url" :src="assetUrl(url)" alt="">
    <DropZone :title="url ? 'عوض کردن عکس' : 'انتخاب عکس'" :hint="hint" accept="image/*" @files="take" />
    <p v-if="error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.cover { display: grid; gap: 10px; align-content: start; }
b { font-weight: 600; font-size: var(--size-m); }
img { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; border-radius: var(--round-s); }
.round img { width: min(150px, 100%); aspect-ratio: 1; border-radius: 50%; justify-self: center; }
.cover :deep(.drop) { min-height: 96px; }
p { font-size: var(--size-s); color: var(--danger); }
</style>
