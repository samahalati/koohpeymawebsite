/** Leaves the account and goes back to the shop's first page; the same from the shop and from the panel. */
export function useSignOut() {
  const session = useSessionStore(), toast = useToastStore()
  return async () => {
    try { await session.logout() }
    catch { return toast.show('خروج انجام نشد، دوباره بزن') }
    await navigateTo('/')
    toast.show('از حسابت خارج شدی')
  }
}
