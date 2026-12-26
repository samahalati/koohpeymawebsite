<script setup lang="ts">
import type { ProductOption } from '~/types/shop'

/** The colours and sizes a buyer chooses from. What is switched off stays on the page, crossed out. */
const { error } = defineProps<{ error?: string, hasModel?: boolean }>()
const options = defineModel<ProductOption[]>({ required: true })
const KINDS = [
  { kind: 'color', title: 'رنگ‌ها', add: 'رنگ دیگر', name: 'نام رنگ', placeholder: 'آبی' },
  { kind: 'size', title: 'سایزها', add: 'سایز دیگر', name: 'سایز', placeholder: '۴۲' },
] as const
const host = useTemplateRef<HTMLElement>('host')

async function add(kind: ProductOption['kind']) {
  options.value = [...options.value, { kind, label: '', swatch: kind === 'color' ? '#1c82b3' : '', in_stock: true }]
  await nextTick()
  host.value?.querySelector<HTMLInputElement>(`.${kind} li:last-child input.label`)?.focus()
}
const change = (option: ProductOption, part: Partial<ProductOption>) => { options.value = options.value.map(each => (each === option ? { ...each, ...part } : each)) }
const drop = (option: ProductOption) => { options.value = options.value.filter(each => each !== option) }
const typed = (event: Event) => (event.target as HTMLInputElement).value
</script>

<template>
  <div ref="host" class="options">
    <section v-for="{ kind, title, add: another, name, placeholder } in KINDS" :key="kind" :class="kind">
      <h3>{{ title }}</h3>
      <ul>
        <li v-for="(option, i) in options.filter(each => each.kind === kind)" :key="i">
          <input v-if="kind === 'color'" type="color" :value="option.swatch" :aria-label="`رنگِ ${option.label || 'تازه'} در صفحه`" @input="change(option, { swatch: typed($event) })">
          <input class="label" :value="option.label" maxlength="20" :aria-label="name" :placeholder="placeholder" @input="change(option, { label: typed($event) })">
          <button type="button" :aria-pressed="option.in_stock" :aria-label="`${option.label || name} موجود است`" @click="change(option, { in_stock: !option.in_stock })">{{ option.in_stock ? 'موجود' : 'ناموجود' }}</button>
          <button type="button" class="gone" :aria-label="`برداشتن ${option.label || name}`" @click="drop(option)"><UiIcon name="close" :size="16" /></button>
        </li>
      </ul>
      <button type="button" class="add" @click="add(kind)"><UiIcon name="plus" :size="16" />{{ another }}</button>
    </section>
    <p v-if="hasModel" class="note">رنگ‌ها را به همان ترتیبی بنویس که در فایل سه‌بعدی هستند تا با انتخاب هر رنگ، مدل هم همان رنگ شود.</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px 26px; }
h3 { margin-bottom: 8px; font: 600 var(--size-m)/1.6 var(--text); }
ul { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
li { display: flex; gap: 6px; }
input { min-width: 0; height: 44px; border: 1px solid var(--edge-field); border-radius: var(--round-s); background: #fff; }
.label { flex: 1 1 0; width: 0; padding: 6px 12px; }
input[type='color'] { flex: none; width: 48px; padding: 4px; cursor: pointer; }
li button { flex: none; min-width: 44px; height: 44px; padding-inline: 12px; border-radius: var(--round-control); background: var(--tint); font-size: var(--size-s); }
li [aria-pressed='false'] { background: var(--danger-tint); color: var(--danger); }
li .gone { display: grid; place-items: center; padding: 0; background: none; color: var(--muted); }
@media (hover: hover) { .gone:hover { color: var(--danger); } }
.add { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; margin-top: 6px; font-weight: 600; font-size: var(--size-m); color: var(--brand); }
.note, .error { grid-column: 1 / -1; font-size: var(--size-s); color: var(--muted); }
.error { color: var(--danger); }
@media (max-width: 760px) { .options { grid-template-columns: minmax(0, 1fr); } }
</style>
