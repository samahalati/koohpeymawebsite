<script setup lang="ts" generic="T extends string | number">
import type { IconName } from '~/utils/icons'

/** A filter behind one button. The button says what is chosen, so nothing else on the page has to repeat it. */
const { label, options, chosen, multiple = false } = defineProps<{
  label: string
  /** The first line, which takes the filter off. */
  all: string
  options: readonly { value: T, label: string, note?: string, icon?: IconName }[]
  chosen: T | readonly T[] | undefined
  /** More than one may be on together; the list then stays open. */
  multiple?: boolean
}>()
const emit = defineEmits<{ pick: [value: T | undefined] }>()

const isOpen = ref(false)
const isOn = (value: T) => (Array.isArray(chosen) ? chosen.includes(value) : chosen === value)
const names = computed(() => options.filter(({ value }) => isOn(value)).map(option => option.label))
const says = computed(() => (names.value.length > 1 ? `${label}: ${formatNumber(names.value.length)} مورد` : names.value[0] ?? label))

function pick(value?: T) {
  emit('pick', value)
  if (!multiple || value === undefined) isOpen.value = false
}
</script>

<template>
  <UiPop v-model:open="isOpen" :label="label" :says="says" :is-on="!!names.length" :name="names.length ? `${label}: ${names.join('، ')}` : label">
    <button type="button" class="nav-link" :aria-pressed="!names.length" @click="pick()"><UiIcon v-if="options[0]?.icon" name="grid" :size="20" />{{ all }}</button>
    <button v-for="option in options" :key="option.value" type="button" class="nav-link" :aria-pressed="isOn(option.value)" @click="pick(option.value)"><UiIcon v-if="option.icon" :name="option.icon" :size="20" />{{ option.label }}<small v-if="option.note">{{ option.note }}</small></button>
  </UiPop>
</template>

<style scoped>
.nav-link { width: 100%; padding-inline: 12px; border-radius: var(--round-s); }
.icon { color: var(--brand); }
small { margin-inline-start: auto; padding-inline-start: 16px; font-size: var(--size-s); font-weight: 400; color: var(--muted); }
</style>
