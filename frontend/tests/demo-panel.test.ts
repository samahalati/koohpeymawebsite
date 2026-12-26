import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DemoPanel } from '~/panel/demo-panel'
import { DemoGateway } from '~/services/demo-gateway'
import { DemoStore } from '~/services/demo-store'

const read = (name: string) => readFileSync(new URL(`../public/demo/${name}`, import.meta.url), 'utf8')
const files: Record<string, string> = { 'data.json': read('data.json'), 'panel.json': read('panel.json') }
const CUSTOMER = { full_name: 'رها کوهی', phone: '09121234567', province: 'البرز', city: 'کرج', address: 'خیابان درختی', postal_code: '3134567890' }
let panel: DemoPanel, shop: DemoGateway

beforeEach(() => {
  const kept = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => kept.set(key, value) })
  vi.stubGlobal('fetch', async (url: string) => new Response(files[url.split('/').at(-1)!]))
  const store = new DemoStore('/demo')
  panel = new DemoPanel(store)
  shop = new DemoGateway(store)
})

async function buy() {
  const { code } = await shop.placeOrder([{ slug: 'pack', color: '', size: '', quantity: 1 }], CUSTOMER)
  await shop.finishPayment(code, 'success')
  return code
}

describe('dashboard', () => {
  it('adds up the same sales in the figure and in the chart', async () => {
    const { sales, orders, basket, series } = await panel.dashboard(30)
    expect(series).toHaveLength(30)
    expect(series.reduce((sum, day) => sum + day.sales, 0)).toBe(sales.value)
    expect(basket.value).toBe(Math.round(sales.value / orders.value))
    expect(sales.previous).toBeGreaterThan(0)
    expect(series.reduce((sum, day) => sum + day.before, 0)).toBe(sales.previous)
  })
  it('counts a purchase from the shop at once', async () => {
    const before = await panel.dashboard(7)
    const code = await buy(), after = await panel.dashboard(7)
    expect(after.orders.value).toBe(before.orders.value + 1)
    expect(after.todo.to_ship).toBe(before.todo.to_ship + 1)
    expect(after.latest_orders[0]!.code).toBe(code)
  })
  it('shows the oldest messages without an answer', async () => {
    const { messages, todo } = await panel.dashboard(7)
    expect(messages).toHaveLength(Math.min(2, todo.messages))
    expect(messages.every(({ is_answered }) => !is_answered)).toBe(true)
  })
  it('lists what has to be sent, the longest wait first and with photos', async () => {
    const { waiting, todo } = await panel.dashboard(7), times = waiting.map(({ paid_at }) => paid_at)
    expect(waiting).toHaveLength(Math.min(6, todo.to_ship))
    expect(times).toEqual(times.toSorted())
    expect(waiting.every(({ items }) => items.length && items.every(({ image }) => image))).toBe(true)
  })
})

describe('orders', () => {
  it('move one step at a time and the buyer sees the parcel code', async () => {
    const code = await buy()
    await expect(panel.moveOrder(code, { status: 'delivered' })).rejects.toThrow('وضعیتی')
    await panel.moveOrder(code, { status: 'shipped', tracking_code: '۱۲۳۴' })
    expect(await shop.trackOrder(code, CUSTOMER.phone)).toMatchObject({ status: 'shipped', tracking_code: '1234' })
  })
  it('are found by name, phone or code', async () => {
    const code = await buy()
    for (const search of ['رها', '۰۹۱۲۱۲۳۴۵۶۷', code]) {
      const { results } = await panel.orders({ search })
      expect(results.map(order => order.code)).toContain(code)
      expect(results.every(order => order.full_name === CUSTOMER.full_name)).toBe(true)
    }
  })
})

describe('products', () => {
  it('disappear from the shop when hidden', async () => {
    const row = (await panel.products({})).results[0]!
    await panel.saveProduct({ is_active: false }, row.id)
    await expect(shop.product(row.slug)).rejects.toMatchObject({ status: 404 })
  })
  it('show a new price in the shop and refuse a taken address', async () => {
    const [one, two] = (await panel.products({})).results
    await panel.saveProduct({ price: 1_000_000, discount_percent: 25, offer_ends_at: null }, one!.id)
    expect((await shop.product(one!.slug)).final_price).toBe(750_000)
    await expect(panel.saveProduct({ slug: two!.slug }, one!.id)).rejects.toMatchObject({ fields: { slug: expect.any(String) } })
  })
  it('that were sold cannot be deleted', async () => {
    const sold = (await panel.products({ page_size: 50 })).results.find(row => row.sold_count)!
    await expect(panel.deleteProduct(sold.id)).rejects.toThrow('سفارش')
  })
})

it('keeps the colours and sizes of a product, but never the same one twice', async () => {
  const id = (await panel.products({ search: 'شب‌مانی' })).results[0]!.id, green = { kind: 'color' as const, label: 'سبز', swatch: '#2e7d32', in_stock: true }
  expect((await panel.saveProduct({ options: [green] }, id)).options).toEqual([green])
  await expect(panel.saveProduct({ options: [green, green] }, id)).rejects.toMatchObject({ fields: { options: expect.any(String) } })
})
