<script setup lang="ts" generic="Row extends object">
import type { Page } from '~/types/shop'

/** A list of the panel as tiles, page by page, with its waiting and failed states. An empty page shows nothing: the list says why itself. `size` is the narrowest a tile gets. */
const { size = 280 } = defineProps<{
  page?: Page<Row>
  rowKey: (row: Row) => string | number
  label: string
  size?: number
  isBusy?: boolean
  error?: unknown
}>()
defineEmits<{ turn: [page: number], retry: [] }>()
defineSlots<{ default(props: { row: Row }): unknown }>()
</script>

<template>
  <UiNotice v-if="error" icon="warning" title="فهرست باز نشد" :text="(error as Error).message"><UiButton @click="$emit('retry')">دوباره</UiButton></UiNotice>
  <p v-else-if="!page" class="wait" role="status">در حال آوردن…</p>
  <div v-else-if="page.count" :class="{ busy: isBusy }">
    <h2 class="visually-hidden">{{ label }}</h2>
    <ul :style="{ '--tile': `${size}px` }"><li v-for="row in page.results" :key="rowKey(row)"><slot :row="row" /></li></ul>
    <PanelPager :page="page.page" :pages="page.pages" @turn="$emit('turn', $event)" />
  </div>
</template>

<style scoped>
ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(var(--tile), 100%), 1fr)); gap: 14px; }
li { display: grid; min-width: 0; }
.busy { opacity: 0.55; }
.wait { padding: 60px 20px; text-align: center; color: var(--muted); }
</style>
