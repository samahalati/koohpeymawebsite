<script setup lang="ts" generic="T extends string | number">
/** A filter behind one button. The button says what is chosen, so nothing else on the page has to repeat it. */
const { label, options, chosen, multiple = false } = defineProps<{
  label: string
  /** The first line, which takes the filter off. */
  all: string
  options: readonly { value: T, label: string, note?: string }[]
  chosen: T | readonly T[] | undefined
  /** More than one may be on together; the list then stays open. */
  multiple?: boolean
}>()
const emit = defineEmits<{ pick: [value: T | undefined] }>()

const isOpen = ref(false), host = useTemplateRef<HTMLElement>('host'), list = useTemplateRef<HTMLElement>('list'), shift = ref(0)
useDismiss(isOpen, host, true)
const isOn = (value: T) => (Array.isArray(chosen) ? chosen.includes(value) : chosen === value)
const names = computed(() => options.filter(({ value }) => isOn(value)).map(option => option.label))
const says = computed(() => (names.value.length > 1 ? `${label}: ${formatNumber(names.value.length)} مورد` : names.value[0] ?? label))

function pick(value?: T) {
  emit('pick', value)
  if (!multiple || value === undefined) isOpen.value = false
}
/** The list hangs from the right edge of its button; near the left edge of a phone it moves back into the window. */
watch(isOpen, async (open) => {
  shift.value = 0
  if (!open) return
  await nextTick()
  shift.value = Math.max(0, 8 - (list.value?.getBoundingClientRect().left ?? 8))
})
</script>

<template>
  <div ref="host" class="pick">
    <button type="button" class="opener" :class="{ on: names.length }" :aria-expanded="isOpen" :aria-label="names.length ? `${label}: ${names.join('، ')}` : label" @click="isOpen = !isOpen">{{ says }}<UiIcon name="down" :size="12" class="turn" /></button>
    <div v-if="isOpen" ref="list" class="list" role="group" :aria-label="label" :style="{ translate: `${shift}px` }">
      <button type="button" class="nav-link" :aria-pressed="!names.length" @click="pick()">{{ all }}</button>
      <button v-for="option in options" :key="option.value" type="button" class="nav-link" :aria-pressed="isOn(option.value)" @click="pick(option.value)">{{ option.label }}<small v-if="option.note">{{ option.note }}</small></button>
    </div>
  </div>
</template>

<style scoped>
.pick { position: relative; }
.opener { display: inline-flex; align-items: center; gap: 6px; height: var(--control); padding-inline: max(9px, 14 * var(--u)); border: 1px solid var(--line); border-radius: var(--round-control); white-space: nowrap; }
@media (hover: hover) { .opener:hover { background: var(--surface); } }
.on, .on:hover { border-color: var(--brand); color: var(--brand); font-weight: 600; }
.turn { transition: rotate 0.2s; }
[aria-expanded='true'] .turn { rotate: 180deg; }
.list { position: absolute; z-index: 15; top: calc(100% + 6px); right: 0; min-width: 190px; max-height: min(460px, 66vh); overflow-y: auto; padding: 6px; border: 1px solid var(--line); border-radius: var(--round-l); background: var(--paper); box-shadow: var(--lift); }
.nav-link { width: 100%; padding-inline: 12px; border-radius: var(--round-s); }
small { margin-inline-start: auto; padding-inline-start: 16px; font-size: var(--size-s); font-weight: 400; color: var(--muted); }
</style>
