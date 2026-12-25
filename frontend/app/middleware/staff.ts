/** Keeps visitors out of the panel's pages. Django checks again on every request; this only saves them the trip. */
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server || useRuntimeConfig().public.demo) return
  const session = useSessionStore()
  if (!session.isKnown) await session.refresh()
  if (!session.user) return navigateTo({ path: '/login', query: { next: to.fullPath } })
  if (!session.user.is_staff) return abortNavigation(createError({ status: 403, fatal: true }))
})
