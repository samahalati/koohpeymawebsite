<script setup lang="ts">
/** The menu behind a button in the far right corner: the same sheet in the shop and in the panel. */
defineProps<{ label: string }>()
const isOpen = defineModel<boolean>('open', { required: true })
</script>

<template>
  <UiDrawer v-slot="{ close }" v-model:open="isOpen" side="right" :label="label">
    <header>
      <button type="button" aria-label="بستن منو" @click="close"><UiIcon name="close" :size="24" /></button>
      <BrandLogo />
    </header>
    <nav class="cascade" :aria-label="label"><slot /></nav>
    <footer><slot name="foot" /></footer>
  </UiDrawer>
</template>

<style scoped>
/* the cross lies where the button was, so one spot opens and closes the menu */
header { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px 8px; }
header button { width: 48px; height: 48px; display: grid; place-items: center; border-radius: var(--round-control); background: var(--surface); }
@media (hover: hover) { header button:hover { background: var(--tint); } }
nav { flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 0 16px 16px; }
footer { padding: 12px 16px 16px; background: var(--surface); }
nav :deep(.nav-link), footer :deep(.nav-link) { width: 100%; margin-bottom: 2px; }
@media (hover: hover) { footer :slotted(.nav-link:hover) { background: var(--tint); } }
</style>
