/**
 * Pass a request on to Django and its answer back. The browser only ever talks to this origin,
 * so the session cookie stays first-party and there is no CORS to configure.
 */
export const toDjango = defineEventHandler((event) => {
  const { apiOrigin } = useRuntimeConfig(event)
  // Django limits sign-in attempts by address. The caller's own is added last, where they cannot make one up
  const callers = [getRequestHeader(event, 'x-forwarded-for'), getRequestIP(event)].filter(Boolean).join(', ')
  return proxyRequest(event, new URL(event.path, apiOrigin).toString(), {
    headers: { 'x-forwarded-for': callers },
    fetchOptions: { redirect: 'manual' },
  })
})
