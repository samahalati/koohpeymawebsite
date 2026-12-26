import type { Choice, Line, Quote } from '~/types/shop'

const MAX_PER_LINE = 20
const isSame = (a: Line, b: Line) => a.slug === b.slug && a.color === b.color && a.size === b.size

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
      lines.value = fresh.lines.map(({ product, quantity, color, size }) => ({ slug: product.slug, quantity, color, size }))
      storage.write('cart', lines.value)
    }
    catch {
      if (request === latest) failed.value = true
    }
  }

  function set(line: Line) {
    const wanted = { ...line, quantity: Math.min(MAX_PER_LINE, Math.max(0, line.quantity)) }
    const exists = lines.value.some(each => isSame(each, line))
    const next = exists ? lines.value.map(each => (isSame(each, line) ? wanted : each)) : [...lines.value, wanted]
    lines.value = next.filter(({ quantity }) => quantity > 0)
    storage.write('cart', lines.value)
    return reprice()
  }
  function add(slug: string, quantity = 1, { color, size }: Choice = { color: '', size: '' }) {
    const line = { slug, color, size, quantity }
    return set({ ...line, quantity: quantity + (lines.value.find(each => isSame(each, line))?.quantity ?? 0) })
  }

  function clear() {
    lines.value = []
    quote.value = undefined
    storage.write('cart', [])
  }
  function restore() {
    // a basket kept from before there were colours and sizes has neither
    lines.value = storage.read<Partial<Line>[]>('cart', []).map(({ slug = '', quantity = 1, color = '', size = '' }) => ({ slug, quantity, color, size }))
    if (lines.value.length) void reprice()
  }
  return { lines, quote, count, isOpen, failed, add, set, clear, restore, reprice }
})
