<script setup lang="ts">
/** A button that opens a small panel under it: the shell of every filter. `says` is what stands on the button. */
defineProps<{ label: string, says: string, isOn: boolean, name?: string }>()
const isOpen = defineModel<boolean>('open', { default: false })

const host = useTemplateRef<HTMLElement>('host'), panel = useTemplateRef<HTMLElement>('panel'), shift = ref(0)
useDismiss(isOpen, host, true)
/** The panel hangs from the right edge of its button; near the left edge of a phone it moves back into the window. */
watch(isOpen, async (open) => {
  shift.value = 0
  if (!open) return
  await nextTick()
  // measured without the panel's own movement: it is still growing
  shift.value = panel.value ? Math.max(0, 8 - (host.value!.getBoundingClientRect().right - panel.value.offsetWidth)) : 0
})
</script>

<template>
  <div ref="host" class="pop">
    <button type="button" class="opener" :class="{ on: isOn }" :aria-expanded="isOpen" :aria-label="name ?? label" @click="isOpen = !isOpen">{{ says }}<UiIcon name="down" :size="12" class="turn" /></button>
    <Transition name="pop">
      <div v-if="isOpen" ref="panel" class="panel cascade" role="group" :aria-label="label" :style="{ translate: `${shift}px` }"><slot /></div>
    </Transition>
  </div>
</template>

<style scoped>
.pop { position: relative; }
.opener { display: inline-flex; align-items: center; gap: 4px; height: var(--control); padding-inline: max(8px, 12 * var(--u)); border: 1px solid var(--line); border-radius: var(--round-control); white-space: nowrap; }
@media (hover: hover) { .opener:hover { background: var(--surface); } }
.on, .on:hover { border-color: var(--brand); color: var(--brand); font-weight: 600; }
.turn { transition: rotate 0.2s; }
[aria-expanded='true'] .turn { rotate: 180deg; }
.panel { transform-origin: top right; position: absolute; z-index: 15; top: calc(100% + 6px); right: 0; min-width: 190px; max-height: min(480px, 70svh); overflow-y: auto; overscroll-behavior: contain; padding: 4px; border: 1px solid var(--line); border-radius: var(--round-l); background: var(--white); box-shadow: var(--lift); }
</style>
