<script setup lang="ts">
const { mouth = 240, depth = 58 } = defineProps<{ mouth?: number, depth?: number }>()
const box = useTemplateRef<HTMLElement>('box'), path = ref('')

useResizeObserver(box, ({ offsetWidth: width, offsetHeight: height }) => {
  const small = width < 720
  path.value = notchPath({
    width, height, radius: small ? 30 : 56, slant: small ? 6 : 16, depth: small ? depth * 0.86 : depth, mouth: Math.min(mouth, width * 0.44),
  })
})
</script>

<template>
  <div ref="box" class="notched">
    <div class="shape" :style="path ? { clipPath: `path('${path}')` } : undefined"><slot name="backdrop" /></div>
    <div class="title"><slot name="title" /></div>
    <slot />
  </div>
</template>

<style scoped>
.notched { position: relative; }
.shape { position: absolute; inset: 0; z-index: -1; border-radius: 56px; background: var(--shape, var(--brand)); overflow: hidden; color: #fff; isolation: isolate; }
.title { position: absolute; inset: -14px 0 auto; text-align: center; pointer-events: none; }
</style>
