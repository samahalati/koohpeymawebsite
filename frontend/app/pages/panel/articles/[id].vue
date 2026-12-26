<script setup lang="ts">
import type { PanelArticle } from '~/types/panel'

definePageMeta({ layout: 'panel', middleware: 'staff', key: route => route.path })

const { $panel } = useNuxtApp(), toast = useToastStore(), { ask } = useConfirm(), { attempt } = useAttempt()
const param = String(useRoute().params.id), id = param === 'new' ? undefined : Number(param)
const { data: stored } = await usePageData<PanelArticle | null>(`panel-article-${param}`, async () => (id ? $panel.article(id) : null))
const { title = '', slug = '', excerpt = '', body = '', published_at = new Date().toISOString() } = stored.value ?? {}
const fields = reactive({ title, slug, excerpt, body, published_at }), url = ref(stored.value?.cover ?? ''), file = ref<File>()
const { isChanged, mark } = useUnsaved(() => [fields, url.value])
const isPublic = computed(() => stored.value && Date.parse(stored.value.published_at) <= Date.now())

const { isBusy, message, fields: refusals, submit } = useSubmit(async () => {
  stored.value = await $panel.saveArticle({ ...fields }, file.value, id)
  file.value = undefined
  url.value = stored.value.cover
  mark()
  clearNuxtData(key => key === 'home' || key.startsWith('article'))
  toast.show('ذخیره شد')
  if (!id) await navigateTo(`/panel/articles/${stored.value.id}`, { replace: true })
})
async function remove() {
  if (!await ask({ title: `«${fields.title}» پاک شود؟`, text: 'نوشته و عکسش برای همیشه پاک می‌شوند.', action: 'پاک کردن' })) return
  if (await attempt(() => $panel.deleteArticle(id!), 'نوشته پاک شد')) {
    mark()
    await navigateTo('/panel/articles')
  }
}
</script>

<template>
  <div>
    <PanelHeading :title="id ? 'ویرایش نوشته' : 'نوشتهٔ تازه'" :back="{ to: '/panel/articles', label: 'وبلاگ' }" pinned>
      <UiButton v-if="isPublic" :to="`/blog/${stored!.slug}`" tone="outline"><UiIcon name="shop" :size="18" />دیدن در وبلاگ</UiButton>
      <UiButton type="submit" form="article" tone="brand" :disabled="isBusy || !isChanged">{{ isBusy ? 'در حال ذخیره…' : id ? 'ذخیره' : 'ساختن نوشته' }}</UiButton>
    </PanelHeading>
    <form id="article" novalidate @submit.prevent="submit()">
      <PanelCard class="texts">
        <UiField v-model="fields.title" label="عنوان" maxlength="140" :error="refusals.title" />
        <UiField v-model="fields.excerpt" label="خلاصه" maxlength="240" hint="زیر عنوان و روی کارت نوشته می‌آید." :error="refusals.excerpt" />
        <UiField v-model="fields.body" class="body" label="متن" multiline hint="بین پاراگراف‌ها یک خط خالی بگذار." :error="refusals.body" />
      </PanelCard>
      <aside>
        <PanelCard><CoverPicker v-model:url="url" v-model:file="file" label="عکس" :error="refusals.file" /></PanelCard>
        <PanelCard class="texts">
          <UiField v-model="fields.slug" label="نشانی صفحه" dir="ltr" maxlength="50" hint="حروف انگلیسی، عدد و خط تیره" :error="refusals.slug" />
          <PanelDate v-model="fields.published_at" label="زمان انتشار" :error="refusals.published_at" />
          <p v-if="message && !Object.keys(refusals).length" class="error" role="alert">{{ message }}</p>
        </PanelCard>
        <button v-if="id" type="button" class="remove" @click="remove"><UiIcon name="trash" :size="17" />پاک کردن نوشته</button>
      </aside>
    </form>
  </div>
</template>

<style scoped>
form { display: grid; grid-template-columns: minmax(0, 1fr) 350px; gap: 14px; align-items: start; }
aside { display: grid; gap: 14px; }
.texts { display: grid; gap: 18px; }
.body :deep(textarea) { min-height: 420px; line-height: 2; }
.error { color: var(--danger); }
.remove { justify-self: start; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; color: var(--danger); font-weight: 600; }
@media (max-width: 1000px) { form { grid-template-columns: minmax(0, 1fr); } }
</style>
