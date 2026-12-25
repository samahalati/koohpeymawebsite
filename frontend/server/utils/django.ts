/**
 * Pass a request on to Django and its answer back. The browser only ever talks to this origin,
 * so the session cookie stays first-party and there is no CORS to configure.
 */
export const toDjango = defineEventHandler((event) => {
  const { apiOrigin } = useRuntimeConfig(event)
  return proxyRequest(event, new URL(event.path, apiOrigin).toString(), { fetchOptions: { redirect: 'manual' } })
})
