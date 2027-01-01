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
dialog { --from: -100%; width: min(430px, 100%); height: 100dvh; max-height: none; max-width: none; margin: 0 auto 0 0; padding: 0; border: 0; background: var(--white); color: inherit; border-radius: 0 var(--round-l) var(--round-l) 0; translate: var(--from); transition: translate 0.2s var(--ease-drawer), overlay 0.2s allow-discrete, display 0.2s allow-discrete; }
.right { --from: 100%; width: min(320px, 86vw); margin: 0 0 0 auto; border-radius: var(--round-l) 0 0 var(--round-l); }
/* it leaves the way it came, a little faster */
dialog[open] { translate: none; transition-duration: 0.3s; }
@starting-style { dialog[open] { translate: var(--from); } }
dialog::backdrop { background-color: transparent; transition: background-color 0.2s, overlay 0.2s allow-discrete, display 0.2s allow-discrete; }
dialog[open]::backdrop { background-color: rgb(from var(--ink) r g b / 0.5); transition-duration: 0.3s; }
@starting-style { dialog[open]::backdrop { background-color: transparent; } }
.sheet { height: 100%; display: flex; flex-direction: column; }
</style>
