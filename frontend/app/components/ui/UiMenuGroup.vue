<script setup lang="ts">
/** A part of the side menu that folds away. What was closed stays closed on the next visit. */
const { title, waiting = 0 } = defineProps<{ title: string, waiting?: number }>()
const KEY = 'closed-menus', id = useId(), isOpen = ref(true)
const closed = () => storage.read<string[]>(KEY, [])

onMounted(() => { isOpen.value = !closed().includes(title) })
function toggle() {
  isOpen.value = !isOpen.value
  storage.write(KEY, isOpen.value ? closed().filter(each => each !== title) : [...closed(), title])
}
</script>

<template>
  <section>
    <button type="button" class="nav-link" :aria-expanded="isOpen" :aria-controls="id" @click="toggle">
      {{ title }}<span v-if="waiting && !isOpen" class="count">{{ formatNumber(waiting) }}<span class="visually-hidden"> مورد باز</span></span><UiIcon name="down" :size="14" class="chevron" />
    </button>
    <div v-show="isOpen" :id="id"><slot /></div>
  </section>
</template>

<style scoped>
.nav-link { width: 100%; min-height: 44px; margin-top: 8px; font-size: var(--size-s); color: var(--muted); }
.nav-link[aria-expanded='true'] { background: none; }
.chevron { margin-inline-start: auto; transition: rotate 0.2s; }
.count + .chevron { margin-inline-start: 0; }
[aria-expanded='true'] .chevron { rotate: 180deg; }
</style>
