<script setup lang="ts">
const { question, reply } = useConfirm()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
/** Kept while the dialog fades, when the question is already answered. */
const shown = shallowRef(question.value)

watch(question, (next) => {
  if (!next) return dialog.value?.close()
  shown.value = next
  dialog.value?.showModal()
})
</script>

<template>
  <dialog ref="dialog" aria-labelledby="confirm-title" @close="question && reply(false)" @click.self="reply(false)">
    <div v-if="shown">
      <h2 id="confirm-title">{{ shown.title }}</h2>
      <p>{{ shown.text }}</p>
      <div class="row">
        <button type="button" class="yes" @click="reply(true)">{{ shown.action }}</button>
        <button type="button" autofocus @click="reply(false)">نه، برگرد</button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
dialog { width: min(440px, 100% - 32px); padding: 0; border: 0; border-radius: var(--round-l); color: var(--ink); }
dialog::backdrop { background: rgb(from var(--ink) r g b / 0.55); }
dialog > div { padding: 28px; }
h2 { font-size: var(--size-l); }
p { margin-top: 8px; color: var(--muted); }
.row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 24px; }
button { min-height: var(--control); padding: 4px 20px; border-radius: var(--round-control); background: var(--surface); font-weight: 600; }
.yes { background: var(--danger); color: var(--white); }
</style>
