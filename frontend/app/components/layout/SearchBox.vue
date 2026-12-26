<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

const { $shop } = useNuxtApp()
const host = useTemplateRef<HTMLFormElement>('host')
const text = ref(''), found = shallowRef<ProductCard[]>([]), isOpen = ref(false), failed = ref(false)
useDismiss(isOpen, host)

let timer: ReturnType<typeof setTimeout> | undefined, latest = 0
watch(text, (value) => {
  clearTimeout(timer)
  const search = value.trim(), request = ++latest
  if (search.length < 2) {
    isOpen.value = false
    return
  }
  timer = setTimeout(async () => {
    const page = await $shop.products({ search, page_size: 5 }).catch(() => undefined)
    if (request !== latest) return
    failed.value = !page
    found.value = page?.results ?? []
    isOpen.value = true
  }, 180)
})
function submit() {
  if (text.value.trim()) void navigateTo({ path: '/shop', query: { search: text.value.trim() } })
}
</script>

<template>
  <form ref="host" class="search" role="search" @submit.prevent="submit">
    <input v-model="text" type="search" placeholder="جستجوی محصولات" aria-label="جستجوی محصولات" autocomplete="off" enterkeyhint="search">
    <button type="submit" aria-label="جستجو"><UiIcon name="search" :size="20" /></button>
    <div v-if="isOpen" class="results" aria-live="polite">
      <ul v-if="found.length">
        <li v-for="product in found" :key="product.slug"><ProductMini :product="product" /></li>
      </ul>
      <p v-else>{{ failed ? 'جستجو جواب نداد. دوباره امتحان کن.' : `چیزی با «${text.trim()}» پیدا نشد. واژهٔ کوتاه‌تری بنویس.` }}</p>
    </div>
  </form>
</template>

<style scoped>
.search { position: relative; display: flex; align-items: center; height: var(--control); border: 1px solid var(--edge-field); border-radius: var(--round-control); background: var(--paper); }
input { flex: 1; min-width: 0; height: 100%; padding: 0 4px; border: 0; background: none; font-size: var(--size-m); text-overflow: ellipsis; outline: 0; }
.search:has(input:focus) { border-color: var(--brand); box-shadow: 0 0 0 1px var(--brand); }
input::placeholder { color: var(--muted); }
input::-webkit-search-cancel-button { display: none; }
button { order: -1; width: var(--control); height: var(--control); display: grid; place-items: center; }
@media (hover: hover) { button:hover { color: var(--brand); } }
.results { position: absolute; z-index: 5; inset: calc(100% + 10px) 0 auto; min-width: 280px; padding: 10px; background: #fff; border-radius: var(--round-l); border: 1px solid var(--line); box-shadow: var(--lift); }
.results :deep(.mini) { padding: 6px 10px; border-radius: var(--round-s); }
@media (hover: hover) { .results :deep(.mini:hover) { background: var(--surface); } }
.results :deep(.picture) { flex-basis: 56px; height: 60px; }
p { padding: 12px; font-size: var(--size-m); color: var(--muted); }
</style>
