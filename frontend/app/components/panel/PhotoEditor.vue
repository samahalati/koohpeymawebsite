<script setup lang="ts">
import type { PhotoDraft } from '~/types/panel'

/** A row of photos whose order counts. The first one is what the shop's cards show. */
const { prepare, tall = false } = defineProps<{ prepare: (file: File) => Promise<Partial<PhotoDraft> & { file: File }>, hint: string, tall?: boolean, captions?: boolean, first?: string }>()
const photos = defineModel<PhotoDraft[]>({ required: true })
const toast = useToastStore(), waiting = ref(0)

async function add(files: File[]) {
  waiting.value += files.length
  for (const file of files) {
    try {
      const ready = await prepare(file)
      photos.value = [...photos.value, { ...ready, url: localUrl(ready.file) }]
    }
    catch (error) { toast.show((error as Error).message) }
    finally { waiting.value-- }
  }
}
function move(from: number, by: number) {
  const next = [...photos.value]
  next.splice(from + by, 0, ...next.splice(from, 1))
  photos.value = next
}
const drop = (gone: number) => { photos.value = photos.value.filter((_, i) => i !== gone) }
const describe = (i: number, caption?: string) => { photos.value = photos.value.map((photo, n) => (n === i ? { ...photo, caption } : photo)) }
</script>

<template>
  <ul class="photos" :class="{ tall }">
    <li v-for="(photo, i) in photos" :key="photo.url">
      <figure>
        <img :src="assetUrl(photo.url)" :alt="`عکس ${formatNumber(i + 1)}`" :class="{ whole: !tall }">
        <figcaption v-if="first && i === 0">{{ first }}</figcaption>
      </figure>
      <div class="tools">
        <button type="button" :disabled="i === 0" :aria-label="`عکس ${formatNumber(i + 1)} جلوتر`" @click="move(i, -1)"><UiIcon name="back" :size="17" /></button>
        <button type="button" :disabled="i === photos.length - 1" :aria-label="`عکس ${formatNumber(i + 1)} عقب‌تر`" @click="move(i, 1)"><ArrowLeft :size="17" /></button>
        <button type="button" class="gone" :aria-label="`برداشتن عکس ${formatNumber(i + 1)}`" @click="drop(i)"><UiIcon name="trash" :size="17" /></button>
      </div>
      <input v-if="captions" :value="photo.caption" maxlength="80" :aria-label="`نوشتهٔ عکس ${formatNumber(i + 1)}`" placeholder="نوشتهٔ روی عکس" @input="describe(i, ($event.target as HTMLInputElement).value)">
    </li>
    <li class="add"><DropZone :title="waiting ? `در حال آماده کردن ${formatNumber(waiting)} عکس…` : 'افزودن عکس'" :hint="hint" accept="image/*" multiple :disabled="waiting > 0" @files="add" /></li>
  </ul>
</template>

<style scoped>
.photos { display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 14px; }
figure { position: relative; aspect-ratio: 1; border-radius: var(--round-s); background: var(--surface); overflow: hidden; }
.tall figure { aspect-ratio: 9 / 16; }
img { width: 100%; height: 100%; object-fit: cover; }
.whole { object-fit: contain; }
figcaption { position: absolute; inset: auto 10px 10px auto; padding: 1px 12px; border-radius: var(--round-control); background: var(--ink); color: #fff; font-size: var(--size-s); }
.tools { display: flex; justify-content: center; }
.tools button { width: 44px; height: 44px; display: grid; place-items: center; border-radius: var(--round-control); }
@media (hover: hover) { .tools button:hover:enabled { background: var(--surface); } }
.gone { color: var(--danger); }
input { width: 100%; min-height: 44px; padding: 4px 12px; border: 1px solid var(--edge-field); border-radius: var(--round-s); font-size: var(--size-s); }
.add { display: grid; align-content: start; }
.add :deep(.drop) { aspect-ratio: 1; }
.tall .add :deep(.drop) { aspect-ratio: 9 / 16; }
@media (max-width: 560px) { .photos { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; } }
</style>
