<script setup lang="ts">
/** A background panel whose top steps down on the right: `lower` is the width of the low part, `drop` its depth. */
const { lower, drop, radius = 46, from = 0 } = defineProps<{ lower: number | `${number}%`, drop: number, radius?: number, from?: number }>()
const box = useTemplateRef<HTMLElement>('box'), outline = ref('')

useResizeObserver(box, ({ offsetWidth: width, offsetHeight: height }) => {
  const right = typeof lower === 'number' ? lower : width * Number.parseFloat(lower) / 100
  outline.value = width < from ? '' : `path('${stepPath({ width, height, radius, stepX: width - right, stepY: drop })}')`
})
</script>

<template>
  <div ref="box" class="stepped" :style="{ clipPath: outline }" />
</template>

<style scoped>
.stepped { position: absolute; inset: 0; z-index: -1; border-radius: var(--round-l); background: var(--tint); }
</style>
