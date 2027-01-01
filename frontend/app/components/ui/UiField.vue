<script setup lang="ts">
defineOptions({ inheritAttrs: false })
const { error } = defineProps<{ label: string, error?: string, hint?: string, multiline?: boolean }>()
const model = defineModel<string>({ required: true })
/** A password can be looked at while it is typed. */
const isSeen = ref(false)
const { class: outer, ...attrs } = useAttrs(), id = useId()
/** A refusal is about the old text, so it goes away with the first key. */
const isEdited = ref(false), refusal = computed(() => (isEdited.value ? undefined : error))
watch(() => error, () => { isEdited.value = false })

function type(event: Event) {
  model.value = (event.target as HTMLInputElement).value
  isEdited.value = true
}
</script>

<template>
  <div class="field" :class="[outer, { invalid: refusal }]">
    <label :for="id">{{ label }}</label>
    <div class="box">
      <component
        :is="multiline ? 'textarea' : 'input'" :id="id" v-bind="attrs" :type="isSeen ? 'text' : attrs.type" :value="model" :rows="multiline ? 4 : undefined"
        :dir="attrs.type === 'password' ? 'ltr' : (attrs.dir as string | undefined)"
        :aria-invalid="!!refusal" :aria-describedby="refusal || hint ? `${id}-note` : undefined"
        @input="type"
      />
      <button v-if="attrs.type === 'password'" type="button" class="link see" :aria-pressed="isSeen" @click="isSeen = !isSeen">{{ isSeen ? 'پنهان' : 'نمایش' }}</button>
    </div>
    <p v-if="refusal || hint" :id="`${id}-note`" :role="refusal ? 'alert' : undefined">{{ refusal || hint }}</p>
  </div>
</template>

<style scoped>
.field { display: grid; gap: 6px; align-content: start; min-width: 0; }
label { font-weight: 600; font-size: var(--size-m); }
.box { position: relative; }
/* a password is Latin: it is typed from the left, and the button stands at the right end of the field */
input[dir='ltr'] { padding-right: 76px; }
.see { position: absolute; top: 50%; right: 14px; translate: 0 -50%; margin: 0; }
input, textarea { width: 100%; min-height: var(--control); padding: 8px max(10px, 18 * var(--u)); border: 1px solid var(--edge-field); border-radius: var(--round-s); background: #fff; font-size: var(--size-m); transition: border-color 0.2s; }
@media (hover: hover) { input:hover, textarea:hover { border-color: var(--muted); } }
textarea { resize: vertical; }
p { font-size: var(--size-s); line-height: 1.7; color: var(--muted); }
.invalid input, .invalid textarea { border-color: var(--danger); }
.invalid p { color: var(--danger); }
</style>
