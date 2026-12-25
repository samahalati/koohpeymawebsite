/** The products behind a list of slugs kept in the browser, in the order they were added. */
export function useListedProducts<T extends { slug: string }>(name: string, slugs: () => string[], load: (slugs: string[]) => Promise<T[]>) {
  return useAsyncData(name, async () => {
    const wanted = slugs()
    if (!wanted.length) return []
    const found = await load(wanted)
    return wanted.flatMap(slug => found.find(product => product.slug === slug) ?? [])
  }, { server: false, watch: [slugs], default: () => [] })
}
