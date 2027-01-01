<script setup lang="ts">
import type { Message } from '~/types/panel'

definePageMeta({ layout: 'panel', middleware: 'staff' })

const { $panel } = useNuxtApp(), { ask } = useConfirm(), { attempt, isBusy: isSaving } = useAttempt()
const { query, data, error, refresh, change } = usePanelList<Message>('messages', ['state'], ({ state, page, page_size }) => $panel.messages({
  page: Number(page), page_size: Number(page_size), ...(state && { is_answered: state === 'answered' }),
}))
const STATES = [{ value: 'open', label: 'بی‌جواب' }, { value: 'answered', label: 'جواب‌داده' }] as const
const state = computed(() => query.value.state as 'open' | 'answered' | undefined)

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
    <PanelHeading title="پیام‌ها" />
    <UiFilters :count="data ? `${formatNumber(data.count)} پیام` : ''" :is-filtered="!!state" @clear="change({ state: undefined })"><UiPick label="وضعیت" all="همهٔ پیام‌ها" :options="STATES" :chosen="state" @pick="change({ state: $event })" /></UiFilters>
    <UiNotice v-if="error" icon="warning" title="پیام‌ها باز نشد" :text="error.message"><UiButton @click="refresh()">دوباره</UiButton></UiNotice>
    <UiNotice v-else-if="data && !data.count" icon="message" :title="state === 'open' ? 'پیام بی‌جوابی نیست' : 'پیامی نیست'" />
    <ul v-else-if="data" class="tiles">
      <li v-for="message in data.results" :key="message.id" :class="{ answered: message.is_answered }">
        <header><b>{{ message.name }}</b><time :datetime="message.created_at">{{ formatMoment(message.created_at) }}</time></header>
        <p>{{ message.message }}</p>
        <div class="tools">
          <a :href="`tel:${message.phone}`"><UiIcon name="phone" :size="17" /><bdi>{{ formatDigits(message.phone) }}</bdi></a>
          <button type="button" :disabled="isSaving" @click="mark(message)"><UiIcon :name="message.is_answered ? 'undo' : 'check'" :size="17" />{{ message.is_answered ? 'هنوز بی‌جواب است' : 'جواب دادم' }}</button>
          <button type="button" class="gone" :disabled="isSaving" :aria-label="`پاک کردن پیام ${message.name}`" @click="remove(message)"><UiIcon name="trash" :size="17" /></button>
        </div>
      </li>
    </ul>
    <PanelPager v-if="data" :page="data.page" :pages="data.pages" @turn="change({ page: $event })" />
  </div>
</template>

<style scoped>
ul { --most: 3; --least: 240px; }
li { display: flex; flex-direction: column; padding: 16px 20px 8px; border-radius: var(--round-l); background: var(--accent-tint); }
.answered { background: var(--surface); }
li header { display: flex; justify-content: space-between; gap: 16px; }
li header b { font-size: var(--size-l); }
time { font-size: var(--size-s); color: var(--muted); }
li p { flex: 1; margin-block: 8px 12px; font-size: var(--size-m); white-space: pre-line; overflow-wrap: anywhere; }
.tools { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.tools > * { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-width: 44px; min-height: 44px; padding-inline: clamp(8px, 3vw, 12px); border-radius: var(--round-control); background: var(--white); font-weight: 700; font-size: var(--size-s); }
@media (hover: hover) { .tools > :hover { background: var(--tint); } }
.tools .gone { margin-inline-start: auto; padding: 0; background: none; }
@media (hover: hover) { .tools .gone:hover { background: var(--danger-tint); color: var(--danger); } }
</style>
