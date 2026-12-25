<script setup lang="ts">
defineOptions({ inheritAttrs: false })
defineProps<{ label: string, error?: string, hint?: string, multiline?: boolean }>()
const model = defineModel<string>({ required: true })
const { class: outer, ...attrs } = useAttrs(), id = useId()
</script>

<template>
  <div class="field" :class="[outer, { invalid: error }]">
    <label :for="id">{{ label }}</label>
    <component
      :is="multiline ? 'textarea' : 'input'" :id="id" v-bind="attrs" :value="model" :rows="multiline ? 4 : undefined"
      :aria-invalid="!!error" :aria-describedby="error || hint ? `${id}-note` : undefined"
      @input="model = ($event.target as HTMLInputElement).value"
    />
    <p v-if="error || hint" :id="`${id}-note`" :role="error ? 'alert' : undefined">{{ error || hint }}</p>
  </div>
</template>

<style scoped>
.field { display: grid; gap: 6px; align-content: start; min-width: 0; }
label { font-weight: 600; font-size: 15px; }
input, textarea { width: 100%; min-height: 52px; padding: 10px 18px; border: 1.5px solid var(--line); border-radius: var(--round-s); background: #fff; font-size: 16px; transition: border-color 0.2s; }
input:hover, textarea:hover { border-color: var(--muted); }
textarea { resize: vertical; }
p { font-size: 14px; line-height: 1.7; color: var(--muted); }
.invalid input, .invalid textarea { border-color: var(--danger); }
.invalid p { color: var(--danger); }
</style>
