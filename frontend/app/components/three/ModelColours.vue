<script setup lang="ts">
import type { ModelStage } from '#components'

/** Buttons for the material variants inside a model. The names come from the file; these are how we show them. */
const COLOURS: Record<string, { label: string, value: string }> = {
  midnight: { label: 'آبی', value: '#1c82b3' },
  beach: { label: 'صورتی', value: '#dba09a' },
  street: { label: 'مشکی', value: '#1d1f26' },
}
const { viewer } = defineProps<{ viewer: InstanceType<typeof ModelStage> | null }>()
const chosen = ref(0)

function paint(index: number) {
  chosen.value = index
  void viewer?.stage?.useVariant(index)
}
</script>

<template>
  <div v-if="viewer?.variants.length" class="colours" role="group" aria-label="رنگ">
    <button v-for="(name, i) in viewer.variants" :key="name" type="button" :aria-label="`رنگ ${COLOURS[name]?.label ?? name}`" :aria-pressed="i === chosen" @click="paint(i)">
      <i :style="{ background: COLOURS[name]?.value ?? 'var(--muted)' }" />
    </button>
  </div>
</template>

<style scoped>
.colours { display: flex; }
button { width: 46px; height: 46px; display: grid; place-items: center; border-radius: 50%; }
i { width: 30px; height: 30px; border-radius: 50%; border: 2px solid #fff; box-shadow: 0 0 0 1px var(--line); }
[aria-pressed='true'] i { outline: 2px solid var(--accent); outline-offset: 4px; }
</style>
