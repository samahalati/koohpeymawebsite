<script setup lang="ts">
/** A whole number, shown with separators and typed with any digits. */
const { max = Number.MAX_SAFE_INTEGER } = defineProps<{ label: string, unit?: string, hint?: string, error?: string, max?: number }>()
const model = defineModel<number>({ required: true })
const id = useId(), isTyping = ref(false)
const shown = computed(() => (isTyping.value ? formatCount(model.value) : formatNumber(model.value)))

function type(event: Event) {
  const field = event.target as HTMLInputElement
  model.value = Math.min(max, Number(normalize(field.value).replace(/\D/g, '')))
  field.value = shown.value
}
</script>

<template>
  <div class="number" :class="{ invalid: error }">
    <label :for="id">{{ label }}</label>
    <span><input :id="id" :value="shown" inputmode="numeric" autocomplete="off" :aria-invalid="!!error" :aria-describedby="error || hint ? `${id}-note` : undefined" @focus="isTyping = true" @blur="isTyping = false" @input="type"><small v-if="unit">{{ unit }}</small></span>
    <p v-if="error || hint" :id="`${id}-note`">{{ error || hint }}</p>
  </div>
</template>

<style scoped>
.number { display: grid; gap: 4px; align-content: start; min-width: 0; }
label { font-weight: 600; font-size: var(--size-m); }
span { position: relative; }
input { width: 100%; min-height: var(--control); padding: 8px max(8px, 16 * var(--u)); border: 1px solid var(--edge-field); border-radius: var(--round-s); background: var(--white); font-size: var(--size-m); }
@media (hover: hover) { input:hover { border-color: var(--muted); } }
small { position: absolute; inset-block: 0; inset-inline-end: max(8px, 16 * var(--u)); display: grid; place-items: center; color: var(--muted); font-size: var(--size-s); pointer-events: none; }
p { font-size: var(--size-s); line-height: 1.7; color: var(--muted); }
.invalid input { border-color: var(--danger); }
.invalid p { color: var(--danger); }
</style>
