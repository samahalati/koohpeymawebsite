<script setup lang="ts">
import { Trash2 } from '@lucide/vue'
import type { PanelCategory, PhotoDraft } from '~/types/panel'

const { category, position } = defineProps<{ category?: PanelCategory, position: number }>()
const emit = defineEmits<{ saved: [category?: PanelCategory], close: [] }>()

const { $panel } = useNuxtApp(), toast = useToastStore(), { ask } = useConfirm(), { attempt } = useAttempt()
const fields = reactive({ name: category?.name ?? '', slug: category?.slug ?? '' }), place = ref(position + 1)
const url = ref(category?.image ?? ''), file = ref<File>()
const stories = ref<PhotoDraft[]>(category?.stories.map(story => ({ ...story })) ?? [])
const { isChanged, mark } = useUnsaved(() => [fields, place.value, url.value, stories.value])

const { isBusy, message, fields: refusals, submit } = useSubmit(async () => {
  let saved = await $panel.saveCategory({ ...fields, position: Math.max(0, place.value - 1) }, file.value, category?.id)
  if (category && JSON.stringify(stories.value) !== JSON.stringify(category.stories)) saved = await $panel.saveStories(saved.id, stories.value)
  mark()
  toast.show(category ? 'ذخیره شد' : 'دسته ساخته شد؛ حالا استوری‌هایش را بگذار')
  emit('saved', saved)
})
async function remove() {
  if (!await ask({ title: `دستهٔ «${category!.name}» پاک شود؟`, text: 'عکس‌های استوری‌اش هم پاک می‌شوند.', action: 'پاک کردن' })) return
  if (await attempt(() => $panel.deleteCategory(category!.id), 'دسته پاک شد')) {
    mark()
    emit('saved')
  }
}
async function close() {
  if (!isChanged.value || await ask({ title: 'تغییرها ذخیره نشده', text: 'اگر ببندی، تغییرهای این دسته از بین می‌رود.', action: 'بستن بدون ذخیره' })) {
    mark()
    emit('close')
  }
}
const prepare = async (chosen: File) => ({ file: chosen, caption: '' })
</script>

<template>
  <PanelCard :title="category ? category.name : 'دستهٔ تازه'">
    <form novalidate @submit.prevent="submit()">
      <div class="columns">
        <CoverPicker v-model:url="url" v-model:file="file" label="عکس دایره" :error="refusals.file" round />
        <div class="texts">
          <UiField v-model="fields.name" label="نام" maxlength="60" :error="refusals.name" />
          <UiField v-model="fields.slug" label="نشانی" dir="ltr" maxlength="50" :error="refusals.slug" hint="حروف انگلیسی، عدد و خط تیره" />
          <PanelNumber v-model="place" label="جای دسته از راست" :max="99" :error="refusals.position" />
        </div>
      </div>
      <fieldset v-if="category">
        <legend>استوری</legend>
        <PhotoEditor v-model="stories" :prepare="prepare" hint="عمودی، ۹ به ۱۶" tall captions />
      </fieldset>
      <p v-if="message" class="error" role="alert">{{ message }}</p>
      <div class="row">
        <UiButton type="submit" tone="brand" :disabled="isBusy || !isChanged">{{ isBusy ? 'در حال ذخیره…' : category ? 'ذخیره' : 'ساختن دسته' }}</UiButton>
        <button type="button" @click="close">بستن</button>
        <button v-if="category" type="button" class="remove" @click="remove"><Trash2 :size="17" />پاک کردن دسته</button>
      </div>
    </form>
  </PanelCard>
</template>

<style scoped>
form, .texts { display: grid; gap: 18px; }
form { gap: 26px; }
.columns { display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 26px; }
.texts { max-width: 460px; align-content: start; }
fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
legend { padding: 0; margin-bottom: 10px; font-weight: 600; }
.error { color: var(--danger); }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.row button:not(.button) { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding-inline: 16px; font-weight: 600; }
.remove { margin-inline-start: auto; color: var(--danger); }
@media (max-width: 640px) { .columns { grid-template-columns: minmax(0, 1fr); } }
</style>
