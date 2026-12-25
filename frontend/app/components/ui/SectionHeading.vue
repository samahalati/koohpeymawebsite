<script setup lang="ts">
import type { FunctionalComponent } from 'vue'

defineProps<{ title: string, subtitle?: string, icon: FunctionalComponent, more?: string }>()
</script>

<template>
  <header class="heading">
    <component :is="icon" :size="38" :stroke-width="1.4" aria-hidden="true" />
    <div>
      <h2>{{ title }}</h2>
      <p v-if="subtitle">{{ subtitle }}</p>
    </div>
    <div class="tools">
      <slot />
      <UiButton v-if="more" :to="more" arrow>مشاهده بیشتر</UiButton>
    </div>
  </header>
</template>

<style scoped>
.heading { display: flex; align-items: center; gap: 14px; margin-bottom: 26px; }
h2 { font-size: clamp(19px, 1.7vw, 23px); font-weight: 700; }
p { color: var(--muted); font-size: 15px; line-height: 1.6; }
.tools { margin-inline-start: auto; display: flex; align-items: center; gap: 14px; }
@media (max-width: 640px) {
  .heading { gap: 10px; }
  .heading > svg { width: 30px; }
  .tools :deep(.arrows) { display: none; }
  .tools :deep(.button) { padding-inline: 16px; gap: 8px; min-height: 46px; }
}
</style>
