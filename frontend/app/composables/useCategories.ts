/** Header, home page and filters all show the categories; they are fetched once per visit. */
export function useCategories() {
  const { $shop } = useNuxtApp()
  return useAsyncData('categories', () => $shop.categories(), { default: () => [] })
}
