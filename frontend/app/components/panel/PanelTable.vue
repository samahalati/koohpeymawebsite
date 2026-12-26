<script setup lang="ts" generic="Row extends object">
import type { Page } from '~/types/shop'
import type { Column } from './PanelRows.vue'

/** A list of the panel that comes page by page, with its waiting, failed and empty states. */
defineProps<{
  columns: readonly Column[]
  rowKey: (row: Row) => string | number
  caption: string
  page?: Page<Row>
  isBusy?: boolean
  error?: unknown
  to?: (row: Row) => string
}>()
defineEmits<{ turn: [page: number], retry: [] }>()
const slots = defineSlots<{ [cell: string]: (props: { row: Row }) => unknown }>()
</script>

<template>
  <div class="list" :class="{ busy: isBusy && page }">
    <UiNotice v-if="error" title="فهرست باز نشد" :text="(error as Error).message"><UiButton @click="$emit('retry')">دوباره</UiButton></UiNotice>
    <p v-else-if="!page" class="wait" role="status">در حال آوردن…</p>
    <template v-else-if="page.count">
      <PanelRows :columns="columns" :rows="page.results" :row-key="rowKey" :caption="caption" :to="to">
        <template v-for="{ name } in columns" :key="name" #[name]="{ row }"><component :is="slots[name]" :row="row" /></template>
      </PanelRows>
      <PanelPager :page="page.page" :pages="page.pages" @turn="$emit('turn', $event)" />
    </template>
    <slot v-else name="empty" :row="undefined as never" />
  </div>
</template>

<style scoped>
.list { transition: opacity 0.2s; }
.busy { opacity: 0.55; }
.wait { padding: 60px 20px; text-align: center; color: var(--muted); }
</style>
