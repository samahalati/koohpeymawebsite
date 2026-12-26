<script setup lang="ts">
/** A sheet that slides in from a side of the window. It closes on Escape, on a press outside it, and when a link in it is followed. */
const { side } = defineProps<{ side: 'left' | 'right', label: string }>()
const isOpen = defineModel<boolean>('open', { required: true })
const dialog = useTemplateRef<HTMLDialogElement>('dialog')

watch(isOpen, open => (open ? dialog.value?.showModal() : dialog.value?.close()))
watch(useRoute(), close)

function close() { isOpen.value = false }
function onClick({ target }: MouseEvent) {
  if (target === dialog.value || (target as Element).closest('a')) close()
}
</script>

<template>
  <dialog ref="dialog" :class="side" :aria-label="label" @close="close" @click="onClick"><div class="sheet"><slot :close="close" /></div></dialog>
</template>

<style scoped>
dialog { --from: -100%; width: min(430px, 100%); height: 100dvh; max-height: none; max-width: none; margin: 0 auto 0 0; padding: 0; border: 0; background: #fff; color: inherit; border-radius: 0 var(--round-l) var(--round-l) 0; }
.right { --from: 100%; width: min(320px, 86vw); margin: 0 0 0 auto; border-radius: var(--round-l) 0 0 var(--round-l); }
dialog[open] { animation: arrive 0.35s cubic-bezier(0.2, 0.8, 0.2, 1); }
dialog::backdrop { background: rgb(from var(--ink) r g b / 0.5); }
@keyframes arrive { from { transform: translateX(var(--from)); } }
.sheet { height: 100%; display: flex; flex-direction: column; }
</style>
