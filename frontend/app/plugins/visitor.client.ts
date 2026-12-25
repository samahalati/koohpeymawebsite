/** What this browser remembers is read after hydration, so server and client first render the same page. */
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hooks.hookOnce('app:suspense:resolve', () => {
    useCartStore().restore()
    useSavedStore().restore()
    useCompareStore().restore()
    useSeenStore().restore()
    void useSessionStore().refresh()
  })
})
