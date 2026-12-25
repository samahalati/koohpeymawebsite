import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DemoGateway } from '~/services/demo-gateway'
import { DemoStore } from '~/services/demo-store'

const data = readFileSync(new URL('../public/demo/data.json', import.meta.url), 'utf8')
const CUSTOMER = { full_name: 'رها کوهی', phone: '۰۹۱۲۱۲۳۴۵۶۷', province: 'البرز', city: 'کرج', address: 'خیابان درختی', postal_code: '3134567890' }
let shop: DemoGateway

beforeEach(() => {
  const kept = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => kept.set(key, value) })
  vi.stubGlobal('fetch', async () => new Response(data))
  shop = new DemoGateway(new DemoStore('/demo'))
})

describe('catalogue', () => {
  it('cuts the list into pages', async () => {
    const first = await shop.products({ page_size: 5 }), second = await shop.products({ page_size: 5, page: 2 })
    expect(first.results).toHaveLength(5)
    expect(first.pages).toBe(Math.ceil(first.count / 5))
    expect(second.results[0]!.slug).not.toBe(first.results[0]!.slug)
  })
  it('sorts and limits by the price after discount', async () => {
    const prices = (await shop.products({ ordering: 'price', max_price: 5_000_000, page_size: 48 })).results.map(product => product.final_price)
    expect(prices.length).toBeGreaterThan(1)
    expect(prices).toEqual(prices.toSorted((a, b) => a - b))
    expect(Math.max(...prices)).toBeLessThanOrEqual(5_000_000)
  })
  it('answers 404 for an unknown product', async () => {
    await expect(shop.product('nope')).rejects.toMatchObject({ status: 404 })
  })
})

describe('orders', () => {
  it('never sells more than the stock', async () => {
    const product = (await shop.products()).results.find(each => each.stock > 0)!
    const quote = await shop.quote([{ slug: product.slug, quantity: product.stock + 5 }])
    expect(quote.lines[0]!.quantity).toBe(product.stock)
    expect(quote.total).toBe(quote.subtotal + quote.shipping_fee)
  })
  it('can be placed, paid once and tracked with the same phone', async () => {
    const product = (await shop.products()).results.find(each => each.stock > 0)!
    const { code } = await shop.placeOrder([{ slug: product.slug, quantity: 1 }], CUSTOMER)
    expect((await shop.finishPayment(code, 'success')).status).toBe('paid')
    await expect(shop.finishPayment(code, 'success')).rejects.toThrow()
    expect((await shop.trackOrder(code, '09121234567')).code).toBe(code)
    await expect(shop.trackOrder(code, '09120000000')).rejects.toMatchObject({ status: 404 })
  })
})

it('names every empty box of a form', async () => {
  await expect(shop.contact({ name: ' ', phone: '09121234567', message: '' })).rejects.toMatchObject({ fields: { name: expect.any(String), message: expect.any(String) } })
})

it('keeps no password', async () => {
  const write = vi.spyOn(localStorage, 'setItem')
  await shop.register({ full_name: 'رها', phone: '09121234567', password: 'trail-Sang-4821' })
  expect(JSON.stringify(write.mock.calls)).not.toContain('trail-Sang-4821')
})
