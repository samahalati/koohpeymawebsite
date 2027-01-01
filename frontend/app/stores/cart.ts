import type { Choice, Line, Quote } from '~/types/shop'

const MAX_PER_LINE = 20
const isSame = (a: Line, b: Line) => a.slug === b.slug && a.color === b.color && a.size === b.size

/** The browser keeps only what and how many. Names, prices and stock always come from the shop. */
export const useCartStore = defineStore('cart', () => {
  const lines = ref<Line[]>([]), quote = shallowRef<Quote>(), isOpen = ref(false), failed = ref(false), isKnown = ref(false)
  const count = computed(() => lines.value.reduce((sum, line) => sum + line.quantity, 0))
  const { $shop } = useNuxtApp()
  let latest = 0
  /** True while the shop is pricing, so that old sums can look old. */
  const isPricing = ref(false)
  /** What was last taken out by hand, each with its place, so that one press brings it back. */
  const removed = shallowRef<{ line: Line, at: number }[]>([])

  async function reprice() {
    const request = ++latest
    isPricing.value = true
    try {
      const fresh = await $shop.quote(lines.value)
      if (request !== latest) return
      quote.value = fresh
      failed.value = false
      // the shop may have cut a quantity to its stock, or dropped a product. Whoever buys must hear of it
      const left = fresh.lines.reduce((sum, { quantity }) => sum + quantity, 0)
      if (left < count.value) useToastStore().show('موجودی بعضی کالاها کمتر بود و سبدت اصلاح شد')
      lines.value = fresh.lines.map(({ product, quantity, color, size }) => ({ slug: product.slug, quantity, color, size }))
      storage.write('cart', lines.value)
    }
    catch {
      if (request === latest) failed.value = true
    }
    finally {
      if (request === latest) isPricing.value = false
    }
  }
  function keep(next: Line[]) {
    lines.value = next
    storage.write('cart', next)
    return reprice()
  }

  function set(line: Line) {
    const wanted = { ...line, quantity: Math.min(MAX_PER_LINE, Math.max(0, line.quantity)) }
    const exists = lines.value.some(each => isSame(each, line))
    const next = exists ? lines.value.map(each => (isSame(each, line) ? wanted : each)) : [...lines.value, wanted]
    return keep(next.filter(({ quantity }) => quantity > 0))
  }
  function add(slug: string, quantity = 1, { color, size }: Choice = { color: '', size: '' }) {
    const line = { slug, color, size, quantity }
    removed.value = []
    return set({ ...line, quantity: quantity + (lines.value.find(each => isSame(each, line))?.quantity ?? 0) })
  }

  function drop(isOut: (line: Line) => boolean) {
    removed.value = lines.value.flatMap((line, at) => (isOut(line) ? [{ line, at }] : []))
    return keep(lines.value.filter(line => !isOut(line)))
  }
  /** A whole line goes, however many it counts. */
  const remove = (line: Omit<Line, 'quantity'>) => drop(each => isSame(each, { ...line, quantity: 0 }))
  const empty = () => drop(() => true)
  function undo() {
    const next = [...lines.value]
    for (const { line, at } of removed.value) if (!next.some(each => isSame(each, line))) next.splice(at, 0, line)
    removed.value = []
    return keep(next)
  }

  function clear() {
    removed.value = []
    lines.value = []
    quote.value = undefined
    storage.write('cart', [])
  }
  function restore() {
    // a basket kept from before there were colours and sizes has neither
    lines.value = storage.read<Partial<Line>[]>('cart', []).map(({ slug = '', quantity = 1, color = '', size = '' }) => ({ slug, quantity, color, size }))
    isKnown.value = true
    if (lines.value.length) void reprice()
  }
  return { lines, quote, count, isOpen, failed, isKnown, isPricing, removed, add, set, remove, empty, undo, clear, restore, reprice }
})
