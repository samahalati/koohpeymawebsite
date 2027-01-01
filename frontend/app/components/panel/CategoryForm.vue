<script setup lang="ts">
import type { PanelCategory, PhotoDraft } from '~/types/panel'
import { GEAR_NAMES } from '~/panel/gear'
import type { IconName } from '~/utils/icons'

const { category, position } = defineProps<{ category?: PanelCategory, position: number }>()
const emit = defineEmits<{ saved: [category?: PanelCategory], close: [] }>()

const { $panel } = useNuxtApp(), toast = useToastStore(), { ask } = useConfirm(), { attempt } = useAttempt()
const fields = reactive({ name: category?.name ?? '', slug: category?.slug ?? '', icon: category ? gearIcon(category) as string : '' }), place = ref(position + 1)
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
  <PanelCard tone="tint" :title="category ? category.name : 'دستهٔ تازه'">
    <form novalidate @submit.prevent="submit()">
      <div class="columns">
        <CoverPicker v-model:url="url" v-model:file="file" label="عکس دایره" :error="refusals.file" round />
        <div class="texts">
          <UiField v-model="fields.name" label="نام" maxlength="60" :error="refusals.name" />
          <UiField v-model="fields.slug" label="نشانی" dir="ltr" maxlength="50" :error="refusals.slug" hint="حروف انگلیسی، عدد و خط تیره" />
          <PanelNumber v-model="place" label="جای دسته از راست" :max="99" :error="refusals.position" />
        </div>
      </div>
      <fieldset>
        <legend>آیکون</legend>
        <div class="shapes">
          <button v-for="(name, shape) in GEAR_NAMES" :key="shape" type="button" :title="name" :aria-label="name" :aria-pressed="fields.icon === shape" @click="fields.icon = shape"><UiIcon :name="shape as IconName" :size="24" /></button>
        </div>
      </fieldset>
      <fieldset v-if="category">
        <legend>استوری</legend>
        <PhotoEditor v-model="stories" :prepare="prepare" hint="عمودی، ۹ به ۱۶" tall captions />
      </fieldset>
      <p v-if="message" class="error" role="alert">{{ message }}</p>
      <div class="row">
        <UiButton type="submit" :disabled="isBusy || !isChanged">{{ isBusy ? 'در حال ذخیره…' : category ? 'ذخیره' : 'ساختن دسته' }}</UiButton>
        <button type="button" @click="close">بستن</button>
        <button v-if="category" type="button" class="remove" @click="remove"><UiIcon name="trash" :size="17" />پاک کردن دسته</button>
      </div>
    </form>
  </PanelCard>
</template>

<style scoped>
form, .texts { display: grid; gap: 16px; }
form { gap: 24px; }
.columns { display: grid; grid-template-columns: minmax(0, 220fr) minmax(0, 460fr) minmax(0, 330fr); gap: max(12px, 24 * var(--u)); }
.texts { min-width: 0; align-content: start; }
fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
legend { padding: 0; margin-bottom: 8px; font-weight: 600; }
.shapes { display: flex; flex-wrap: wrap; gap: 4px; }
.shapes button { width: 44px; height: 44px; display: grid; place-items: center; border-radius: var(--round-l); background: var(--white); }
@media (hover: hover) { .shapes button:hover { background: var(--tint-deep); } }
.shapes [aria-pressed='true'], .shapes [aria-pressed='true']:hover { background: var(--brand); color: var(--white); }
.error { color: var(--danger); }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.row button:not(.button) { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding-inline: 16px; font-weight: 600; }
.remove { margin-inline-start: auto; color: var(--danger); }
</style>
