/** Two lists of products kept in the browser: hearts and comparisons. They differ in name and size only. */
function defineSlugList(name: string, limit: number) {
  return defineStore(name, () => {
    const slugs = ref<string[]>([])

    const has = (slug: string) => slugs.value.includes(slug)
    function save(next: string[]) {
      slugs.value = next
      storage.write(name, next)
    }
    /** Returns false when the list is full. */
    function toggle(slug: string) {
      if (!has(slug) && slugs.value.length >= limit) return false
      save(has(slug) ? slugs.value.filter(each => each !== slug) : [...slugs.value, slug])
      return true
    }
    const restore = () => { slugs.value = storage.read<string[]>(name, []) }
    return { slugs, limit, has, toggle, restore }
  })
}

export const useSavedStore = defineSlugList('saved', 48)
export const useCompareStore = defineSlugList('compare', 4)
