<script setup lang="ts" generic="Row extends object">
import type { Page } from '~/types/shop'

/** Every list of the panel: a table on wide screens, one card per row on a phone. */
const { rowKey, to } = defineProps<{
  columns: readonly { name: string, label: string, end?: boolean }[]
  rowKey: (row: Row) => string | number
  caption: string
  page?: Page<Row>
  isBusy?: boolean
  error?: unknown
  /** Where a row leads. The first cell carries the link; a press anywhere on the row follows it. */
  to?: (row: Row) => string
}>()
defineEmits<{ turn: [page: number], retry: [] }>()
const slots = defineSlots<{ [cell: string]: (props: { row: Row }) => unknown }>()

function open(event: MouseEvent, row: Row) {
  if (to && !(event.target as Element).closest('a, button, input, label')) void navigateTo(to(row))
}
</script>

<template>
  <div class="list" :class="{ busy: isBusy && page }">
    <UiNotice v-if="error" title="فهرست باز نشد" :text="(error as Error).message"><UiButton @click="$emit('retry')">دوباره</UiButton></UiNotice>
    <p v-else-if="!page" class="wait" role="status">در حال آوردن…</p>
    <template v-else-if="page.count">
      <table>
        <caption class="visually-hidden">{{ caption }}</caption>
        <thead><tr><th v-for="column in columns" :key="column.name" scope="col" :class="{ end: column.end }">{{ column.label }}</th></tr></thead>
        <tbody>
          <tr v-for="row in page.results" :key="rowKey(row)" :class="{ link: to }" @click="open($event, row)">
            <td v-for="column in columns" :key="column.name" :class="{ end: column.end }" :data-label="column.label"><component :is="slots[column.name]" :row="row" /></td>
          </tr>
        </tbody>
      </table>
      <PanelPager :page="page.page" :pages="page.pages" @turn="$emit('turn', $event)" />
    </template>
    <slot v-else name="empty" :row="undefined as never" />
  </div>
</template>

<style scoped>
.list { border-radius: 22px; background: #fff; overflow: hidden; transition: opacity 0.2s; }
.busy { opacity: 0.55; }
.wait { padding: 60px 20px; text-align: center; color: var(--muted); }
table { width: 100%; border-collapse: collapse; font-size: 15px; }
th { padding: 16px 18px 12px; text-align: start; font-size: 13px; font-weight: 600; color: var(--muted); white-space: nowrap; }
td { padding: 12px 18px; border-top: 1px solid var(--surface); vertical-align: middle; }
.end { text-align: end; }
.link { cursor: pointer; }
.link:hover td { background: var(--surface); }
@media (max-width: 760px) {
  thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  table, tbody, tr, td { display: block; }
  tr { padding: 14px 18px; border-top: 8px solid var(--surface); }
  tr:first-child { border-top: 0; }
  td { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 5px 0; border: 0; text-align: start; }
  td::before { content: attr(data-label); flex: none; font-size: 13px; color: var(--muted); }
  td:first-child { padding-bottom: 10px; }
  td:first-child::before { content: none; }
}
</style>
