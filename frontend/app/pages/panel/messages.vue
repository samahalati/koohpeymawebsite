<script setup lang="ts">
import { Check, Phone, Trash2, Undo2 } from '@lucide/vue'
import type { Message } from '~/types/panel'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp(), { ask } = useConfirm(), { attempt, isBusy: isSaving } = useAttempt()
const { query, data, error, refresh, change } = usePanelList<Message>('messages', ['state'], ({ state, page, page_size }) => $panel.messages({
  page: Number(page), page_size: Number(page_size), ...(state && { is_answered: state === 'answered' }),
}))
const STATES = [{ value: undefined, label: 'همه' }, { value: 'open', label: 'بی‌جواب' }, { value: 'answered', label: 'جواب‌داده' }] as const
const state = computed({ get: () => query.value.state as 'open' | 'answered' | undefined, set: value => void change({ state: value }) })

async function act(action: () => Promise<unknown>, done: string) {
  if (await attempt(action, done)) await Promise.all([refresh(), refreshNuxtData('panel-todo')])
}
const mark = ({ id, is_answered }: Message) => act(() => $panel.markAnswered(id, !is_answered), is_answered ? 'به بی‌جواب‌ها برگشت' : 'جواب‌داده شد')
async function remove({ id, name }: Message) {
  if (await ask({ title: `پیام ${name} پاک شود؟`, text: 'پیام پاک‌شده برنمی‌گردد.', action: 'پاک کردن' })) await act(() => $panel.deleteMessage(id), 'پیام پاک شد')
}
</script>

<template>
  <div>
    <PanelHeading title="پیام‌ها" text="پیام‌های صفحهٔ «تماس با ما»."><PanelSegments v-model="state" :options="STATES" label="وضعیت پیام" /></PanelHeading>
    <UiNotice v-if="error" title="پیام‌ها باز نشد" :text="error.message"><UiButton @click="refresh()">دوباره</UiButton></UiNotice>
    <PanelCard v-else-if="data && !data.count"><UiNotice :title="state === 'open' ? 'پیام بی‌جوابی نیست' : 'پیامی نیست'" /></PanelCard>
    <ul v-else-if="data">
      <li v-for="message in data.results" :key="message.id" :class="{ answered: message.is_answered }">
        <header><b>{{ message.name }}</b><time :datetime="message.created_at">{{ formatMoment(message.created_at) }}</time></header>
        <p>{{ message.message }}</p>
        <div class="tools">
          <a :href="`tel:${message.phone}`"><Phone :size="17" /><bdi>{{ formatDigits(message.phone) }}</bdi></a>
          <button type="button" :disabled="isSaving" @click="mark(message)"><component :is="message.is_answered ? Undo2 : Check" :size="17" />{{ message.is_answered ? 'هنوز بی‌جواب است' : 'جواب دادم' }}</button>
          <button type="button" class="gone" :disabled="isSaving" :aria-label="`پاک کردن پیام ${message.name}`" @click="remove(message)"><Trash2 :size="17" /></button>
        </div>
      </li>
    </ul>
    <PanelPager v-if="data" :page="data.page" :pages="data.pages" @turn="change({ page: $event })" />
  </div>
</template>

<style scoped>
ul { display: grid; gap: 12px; }
li { padding: 20px 24px 14px; border-radius: 22px; background: #fff; }
.answered b, .answered p { color: var(--muted); }
li header { display: flex; justify-content: space-between; gap: 16px; }
time { font-size: 14px; color: var(--muted); }
li p { margin-block: 6px 10px; max-width: 80ch; white-space: pre-line; overflow-wrap: anywhere; }
.tools { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.tools > * { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-width: 44px; min-height: 44px; padding: 4px 16px; border-radius: 99px; background: var(--surface); font-size: 14px; font-weight: 600; }
.tools > :hover { background: var(--tint); }
.gone { margin-inline-start: auto; padding: 0; color: var(--danger); }
@media (max-width: 480px) { .tools > * { padding-inline: 11px; } .gone { min-width: 40px; } }
</style>
