<script setup lang="ts" generic="Row extends object">
export interface Column {
  name: string
  label: string
  /** Numbers stand under each other by their last digit, and the column takes no more room than they need. */
  figure?: boolean
}

/** Rows of a list: a table on wide screens, two lines per row on a phone. */
const { rowKey, to } = defineProps<{
  columns: readonly Column[]
  rows: readonly Row[]
  rowKey: (row: Row) => string | number
  caption: string
  /** Where a row leads. The first cell carries the link; a press anywhere on the row follows it. */
  to?: (row: Row) => string
}>()
const slots = defineSlots<{ [cell: string]: (props: { row: Row }) => unknown }>()

function open(event: MouseEvent, row: Row) {
  if (to && !(event.target as Element).closest('a, button, input, label')) void navigateTo(to(row))
}
</script>

<template>
  <table>
    <caption class="visually-hidden">{{ caption }}</caption>
    <thead><tr><th v-for="column in columns" :key="column.name" scope="col" :class="{ figure: column.figure }">{{ column.label }}</th></tr></thead>
    <tbody>
      <tr v-for="row in rows" :key="rowKey(row)" :class="{ link: to }" @click="open($event, row)">
        <td v-for="column in columns" :key="column.name" :class="{ figure: column.figure }" :data-label="column.label"><component :is="slots[column.name]" :row="row" /></td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
table { width: 100%; border-collapse: collapse; }
th { padding: 6px 12px; border-bottom: 1px solid var(--ink); text-align: start; font-size: 13px; font-weight: 400; color: var(--muted); white-space: nowrap; }
td { height: 46px; padding: 5px 12px; border-bottom: 1px solid var(--line); }
th:first-child, td:first-child { padding-inline-start: 0; }
th:last-child, td:last-child { padding-inline-end: 0; }
.figure { width: 1%; white-space: nowrap; }
.link { cursor: pointer; }
.link:hover td { background: var(--surface); }
@media (max-width: 760px) {
  thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  table, tbody { display: block; }
  tr { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 14px; padding-block: 11px; border-bottom: 1px solid var(--line); }
  tr::after { content: ''; order: 1; flex-basis: 100%; }
  td, td:first-child, td:last-child { order: 2; width: auto; height: auto; padding: 0; border: 0; font-size: 14px; color: var(--muted); }
  /* what it is and what it comes to share the first line, the rest follows below */
  td:first-child { order: 0; flex: 1 1 0; min-width: 0; font-size: 15px; color: var(--ink); }
  td:last-child { order: 1; font-size: 15px; color: var(--ink); }
  .figure.figure { width: auto; }
  .figure:not(:last-child)::before { content: attr(data-label) ': '; }
}
</style>
