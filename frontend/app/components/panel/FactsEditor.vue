<script setup lang="ts">
import type { Fact } from '~/types/panel'

const facts = defineModel<Fact[]>({ required: true })
const list = useTemplateRef<HTMLElement>('list')
const add = async () => {
  facts.value = [...facts.value, { label: '', value: '' }]
  await nextTick()
  list.value?.querySelector<HTMLInputElement>('li:last-child input')?.focus()
}
const drop = (gone: number) => { facts.value = facts.value.filter((_, i) => i !== gone) }
</script>

<template>
  <div>
    <ul ref="list">
      <li v-for="(fact, i) in facts" :key="i">
        <input v-model="fact.label" maxlength="40" :aria-label="`عنوان مشخصهٔ ${formatNumber(i + 1)}`" placeholder="وزن">
        <input v-model="fact.value" maxlength="80" :aria-label="`مقدار مشخصهٔ ${formatNumber(i + 1)}`" placeholder="۱٫۳ کیلوگرم">
        <button type="button" :aria-label="`برداشتن ${fact.label || 'این مشخصه'}`" @click="drop(i)"><UiIcon name="close" :size="18" /></button>
      </li>
    </ul>
    <button v-if="facts.length < 20" type="button" class="add" @click="add"><UiIcon name="plus" :size="18" />مشخصهٔ دیگر</button>
  </div>
</template>

<style scoped>
ul { display: grid; gap: 8px; }
li { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr) 44px; gap: 8px; }
input { min-width: 0; min-height: var(--control); padding: 4px 12px; border: 1px solid var(--edge-field); border-radius: var(--round-s); background: var(--white); font-size: var(--size-m); }
@media (hover: hover) { input:hover { border-color: var(--muted); } }
li button { display: grid; place-items: center; border-radius: var(--round-control); color: var(--muted); }
@media (hover: hover) { li button:hover { background: var(--danger-tint); color: var(--danger); } }
.add { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; margin-top: 8px; font-weight: 600; font-size: var(--size-m); color: var(--brand); }
</style>
