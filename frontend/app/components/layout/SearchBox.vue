<script setup lang="ts">
import { Search } from '@lucide/vue'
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
    <button type="submit" aria-label="جستجو"><Search :size="20" /></button>
    <div v-if="isOpen" class="results" aria-live="polite">
      <ul v-if="found.length">
        <li v-for="product in found" :key="product.slug"><ProductMini :product="product" /></li>
      </ul>
      <p v-else>{{ failed ? 'جستجو جواب نداد. دوباره امتحان کن.' : `چیزی با «${text.trim()}» پیدا نشد. واژهٔ کوتاه‌تری بنویس.` }}</p>
    </div>
  </form>
</template>

<style scoped>
.search { position: relative; display: flex; align-items: center; height: 48px; padding: 4px; border-radius: 99px; background: var(--tint); }
input { flex: 1; min-width: 0; height: 40px; padding: 0 18px; border: 0; border-radius: 99px; background: #fff; font-size: 15px; }
input::placeholder { color: var(--muted); }
input::-webkit-search-cancel-button { display: none; }
button { width: 46px; height: 44px; display: grid; place-items: center; border-radius: 99px; }
button:hover { color: var(--brand); }
.results { position: absolute; z-index: 5; inset: calc(100% + 10px) 0 auto; min-width: 280px; padding: 10px; background: #fff; border-radius: var(--round-m); box-shadow: 0 24px 60px -20px rgb(from var(--ink) r g b / 0.4); }
.results :deep(.mini) { padding: 6px 10px; border-radius: var(--round-s); }
.results :deep(.mini:hover) { background: var(--surface); box-shadow: none; transform: none; }
.results :deep(.picture) { flex-basis: 56px; height: 60px; }
p { padding: 12px; font-size: 15px; color: var(--muted); }
</style>
