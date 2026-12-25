import type { Line, Quote } from '~/types/shop'

const MAX_PER_LINE = 20

/** The browser keeps only what and how many. Names, prices and stock always come from the shop. */
export const useCartStore = defineStore('cart', () => {
  const lines = ref<Line[]>([]), quote = shallowRef<Quote>(), isOpen = ref(false), failed = ref(false)
  const count = computed(() => lines.value.reduce((sum, line) => sum + line.quantity, 0))
  const { $shop } = useNuxtApp()
  let latest = 0

  async function reprice() {
    const request = ++latest
    try {
      const fresh = await $shop.quote(lines.value)
      if (request !== latest) return
      quote.value = fresh
      failed.value = false
      // the shop may have cut a quantity to its stock, or dropped a product
      lines.value = fresh.lines.map(({ product, quantity }) => ({ slug: product.slug, quantity }))
      storage.write('cart', lines.value)
    }
    catch {
      if (request === latest) failed.value = true
    }
  }

  function set(slug: string, quantity: number) {
    const amount = Math.min(MAX_PER_LINE, Math.max(0, quantity)), exists = lines.value.some(line => line.slug === slug)
    if (!exists) lines.value = [...lines.value, { slug, quantity: amount }]
    else lines.value = lines.value.map(line => (line.slug === slug ? { slug, quantity: amount } : line))
    lines.value = lines.value.filter(line => line.quantity > 0)
    storage.write('cart', lines.value)
    return reprice()
  }
  const quantityOf = (slug: string) => lines.value.find(line => line.slug === slug)?.quantity ?? 0
  const add = (slug: string, quantity = 1) => set(slug, quantityOf(slug) + quantity)

  function clear() {
    lines.value = []
    quote.value = undefined
    storage.write('cart', [])
  }
  function restore() {
    lines.value = storage.read<Line[]>('cart', [])
    if (lines.value.length) void reprice()
  }
  return { lines, quote, count, isOpen, failed, add, set, quantityOf, clear, restore, reprice }
})
