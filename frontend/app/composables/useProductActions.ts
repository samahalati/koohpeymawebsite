import type { ProductCard } from '~/types/shop'

/** What the heart, the compare and the buy buttons do, wherever they are drawn. */
export function useProductActions(product: () => Pick<ProductCard, 'slug' | 'name' | 'stock'>) {
  const cart = useCartStore(), saved = useSavedStore(), compare = useCompareStore(), toast = useToastStore()

  function toggleSaved() {
    saved.toggle(product().slug)
    toast.show(saved.has(product().slug) ? `«${product().name}» نشان شد` : `نشانِ «${product().name}» برداشته شد`)
  }
  function toggleCompare() {
    if (!compare.toggle(product().slug)) return toast.show(`برای مقایسه تا ${formatNumber(compare.limit)} کالا جا هست`)
    toast.show(compare.has(product().slug) ? `«${product().name}» به مقایسه رفت` : `«${product().name}» از مقایسه بیرون رفت`)
  }
  async function buy(quantity = 1) {
    await cart.add(product().slug, quantity)
    cart.isOpen = true
  }
  return {
    isSaved: computed(() => saved.has(product().slug)),
    isCompared: computed(() => compare.has(product().slug)),
    toggleSaved, toggleCompare, buy,
  }
}
