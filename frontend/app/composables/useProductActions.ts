import type { Choice, ProductCard } from '~/types/shop'

/** What the heart, the compare and the buy buttons do, wherever they are drawn. */
export function useProductActions(product: () => Pick<ProductCard, 'slug' | 'name' | 'stock' | 'options'>) {
  const cart = useCartStore(), saved = useSavedStore(), compare = useCompareStore(), toast = useToastStore()

  function toggleSaved() {
    saved.toggle(product().slug)
    toast.show(saved.has(product().slug) ? `«${product().name}» نشان شد` : `نشانِ «${product().name}» برداشته شد`)
  }
  function toggleCompare() {
    // the tray at the foot of the page shows what is in it
    if (!compare.toggle(product().slug)) toast.show(`برای مقایسه تا ${formatNumber(compare.limit)} کالا جا هست`)
  }
  /** True while the shop is being asked. A second press then adds nothing. */
  const isBuying = ref(false)
  /** Colours and sizes are chosen on the product's own page, so a card without a choice leads there. */
  async function buy(quantity = 1, choice?: Choice) {
    if (!choice && product().options.length) return void navigateTo(`/product/${product().slug}`)
    if (isBuying.value) return
    isBuying.value = true
    try {
      await cart.add(product().slug, quantity, choice)
      cart.isOpen = true
    }
    finally { isBuying.value = false }
  }
  return {
    isSaved: computed(() => saved.has(product().slug)),
    isCompared: computed(() => compare.has(product().slug)),
    isBuying, toggleSaved, toggleCompare, buy,
  }
}
