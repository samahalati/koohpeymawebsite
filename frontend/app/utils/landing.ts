import type { User } from '~/types/shop'

/** Where signing in leads. The server says who runs the shop: they work in the panel, everyone else has a page of their own. */
export const homeOf = (user: User | null) => (!user ? '/login' : user.is_staff ? '/panel' : '/account')

/** Back to the page a visitor was sent from, if it is one of this site ("//other.site" would leave it) and theirs to open. */
export function landingOf(user: User, from: string) {
  const isOurs = /^\/(?![/\\])/.test(from) && from !== '/account', isPanel = /^\/panel(?![\w-])/.test(from)
  return isOurs && (!isPanel || user.is_staff) ? from : homeOf(user)
}
