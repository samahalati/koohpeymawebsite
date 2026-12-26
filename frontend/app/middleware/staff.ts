/** Keeps visitors out of the panel's pages. Django checks again on every request; this only saves them the trip. */
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const session = useSessionStore()
  if (!session.isKnown) await session.refresh()
  if (!session.user) return navigateTo({ path: '/login', query: { next: to.fullPath } })
  // a customer is not told that there is a panel here
  if (!session.user.is_staff) return abortNavigation(createError({ status: 404, fatal: true }))
})
