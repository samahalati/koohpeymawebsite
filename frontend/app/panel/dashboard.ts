import type * as Panel from '~/types/panel'

/** For the preview only: the sums that backend/apps/panel/dashboard.py does in SQL. */
export const LOW_STOCK = 5
const WAITING = 6, MESSAGES = 2
const DAY = 24 * 60 * 60 * 1000
const tehran = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran' })
const dayOf = (time: number | string) => tehran.format(new Date(time))

export function summarize(days: Panel.Period, orders: Panel.OrderDetail[], products: Panel.ProductRow[], messages: Panel.Message[], now = Date.now()): Panel.Dashboard {
  const calendar = Array.from({ length: 2 * days }, (_, i) => dayOf(now - (2 * days - 1 - i) * DAY))
  const before = new Set(calendar.slice(0, days)), current = new Set(calendar.slice(days))
  const sold = orders.filter(({ paid_at, status }) => paid_at && status !== 'cancelled')
  const within = (period: Set<string>) => sold.filter(({ paid_at }) => period.has(dayOf(paid_at!)))
  const recent = within(current), previous = within(before)
  const compare = (measure: (list: Panel.OrderDetail[]) => number) => ({ value: measure(recent), previous: measure(previous) })
  const total = (list: Panel.OrderDetail[]) => list.reduce((sum, order) => sum + order.total, 0)

  const firsts = new Map<string, string>()
  for (const { phone, paid_at } of orders) if (paid_at && paid_at < (firsts.get(phone) ?? '9')) firsts.set(phone, paid_at)
  const joined = (period: Set<string>) => [...firsts.values()].filter(first => period.has(dayOf(first))).length

  const byDay = Map.groupBy([...recent, ...previous], ({ paid_at }) => dayOf(paid_at!))
  const items = Map.groupBy(recent.flatMap(order => order.items), ({ slug }) => slug)
  const unanswered = messages.filter(({ is_answered }) => !is_answered).sort((a, b) => a.created_at.localeCompare(b.created_at))
  const low = products.filter(({ is_active, stock }) => is_active && stock <= LOW_STOCK)

  return {
    days,
    sales: compare(total),
    orders: compare(list => list.length),
    basket: compare(list => (list.length ? Math.round(total(list) / list.length) : 0)),
    customers: { value: joined(current), previous: joined(before) },
    series: calendar.slice(days).map((day, i) => ({
      day, sales: total(byDay.get(day) ?? []), orders: byDay.get(day)?.length ?? 0, before: total(byDay.get(calendar[i]!) ?? []),
    })),
    top_products: products.flatMap(({ id, slug, name, kind, image }) => {
      const sales = items.get(slug)
      if (!sales) return []
      return [{ id, name, kind, image, quantity: sales.reduce((sum, item) => sum + item.quantity, 0), sales: sales.reduce((sum, item) => sum + item.quantity * item.unit_price, 0) }]
    }).sort((a, b) => b.sales - a.sales).slice(0, 5),
    todo: { to_ship: orders.filter(({ status }) => status === 'paid').length, messages: unanswered.length, low_stock: low.length },
    waiting: orders.filter(({ status }) => status === 'paid').sort((a, b) => a.paid_at!.localeCompare(b.paid_at!)).slice(0, WAITING)
      .map(({ code, full_name, city, total, paid_at, items }) => ({
        code, full_name, city, total, paid_at: paid_at!,
        items,
      })),
    messages: unanswered.slice(0, MESSAGES),
    low_stock: low.sort((a, b) => a.stock - b.stock).slice(0, 6),
    latest_orders: orders.slice(0, 6),
  }
}
