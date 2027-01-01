<script setup lang="ts">
import type { ProductCard } from '~/types/shop'

const { $shop } = useNuxtApp(), route = useRoute()
const host = useTemplateRef<HTMLFormElement>('host')
/** On the shop's page the field keeps the word that is searched for, and clearing it there takes the search off. */
const asked = computed(() => (route.path === '/shop' ? toPersian(String(route.query.search ?? '')) : ''))
const text = ref(asked.value), found = shallowRef<ProductCard[]>([]), total = ref(0), isOpen = ref(false), failed = ref(false)
useDismiss(isOpen, host)
watch(asked, (now) => { text.value = now })

let timer: ReturnType<typeof setTimeout> | undefined, latest = 0
function type(value: string) {
  clearTimeout(timer)
  const search = value.trim(), request = ++latest
  if (!search && asked.value) return void navigateTo({ path: '/shop', query: { ...route.query, search: undefined, page: undefined } })
  if (search.length < 2) {
    isOpen.value = false
    return
  }
  timer = setTimeout(async () => {
    const page = await $shop.products({ search, page_size: 5 }).catch(() => undefined)
    if (request !== latest) return
    failed.value = !page
    found.value = page?.results ?? []
    total.value = page?.count ?? 0
    isOpen.value = true
  }, 180)
}
function submit() {
  clearTimeout(timer)
  latest++
  isOpen.value = false
  if (text.value.trim()) void navigateTo({ path: '/shop', query: { search: text.value.trim() } })
}
</script>

<template>
  <form ref="host" role="search" @submit.prevent="submit">
    <UiSearch v-model="text" label="جستجوی محصولات" hint="جستجو" @type="type" />
    <Transition name="pop">
      <div v-if="isOpen" class="results" aria-live="polite">
        <template v-if="found.length">
          <ul class="cascade">
            <li v-for="product in found" :key="product.slug">
              <NuxtLink :to="`/product/${product.slug}`"><span class="picture"><ProductPicture :image="product.images[0]" alt="" /></span><span class="name">{{ product.kind }} {{ product.name }}</span><b>{{ formatNumber(product.final_price) }}</b></NuxtLink>
            </li>
          </ul>
          <button v-if="total > found.length" type="submit" class="all">دیدن هر {{ formatNumber(total) }} نتیجه</button>
        </template>
        <p v-else>{{ failed ? 'جستجو جواب نداد. دوباره امتحان کن.' : `چیزی با «${text.trim()}» پیدا نشد.` }}</p>
      </div>
    </Transition>
  </form>
</template>

<style scoped>
form { position: relative; }
.results { transform-origin: top center; position: absolute; z-index: 5; top: calc(100% + 6px); left: 0; width: max(100%, 280px); padding: 4px; border: 1px solid var(--line); border-radius: var(--round-l); background: var(--paper); box-shadow: var(--lift); }
li a { display: flex; align-items: center; gap: 8px; padding: 4px 8px; border-radius: var(--round-s); }
@media (hover: hover) { li a:hover, .all:hover { background: var(--surface); } }
.picture { flex: none; width: 38px; height: 38px; }
.name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
b { font-size: var(--size-s); font-weight: 600; }
.all { width: 100%; min-height: 38px; margin-top: 4px; border-radius: var(--round-s); color: var(--brand); font-weight: 600; }
p { padding: 8px; color: var(--muted); }
</style>
