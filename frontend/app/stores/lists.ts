/** Two lists of products kept in the browser: hearts and comparisons. They differ in name and size only. */
function defineSlugList(name: string, limit: number) {
  return defineStore(name, () => {
    /** The server and the first picture of the page do not know yet what the browser keeps. */
    const slugs = ref<string[]>([]), isKnown = ref(false)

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
    function restore() {
      slugs.value = storage.read<string[]>(name, [])
      isKnown.value = true
    }
    return { slugs, isKnown, limit, has, toggle, restore }
  })
}

export const useSavedStore = defineSlugList('saved', 48)
export const useCompareStore = defineSlugList('compare', 4)
