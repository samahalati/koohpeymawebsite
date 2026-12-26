import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DemoGateway } from '~/services/demo-gateway'
import { DEMO_ACCOUNTS, DemoStore } from '~/services/demo-store'
import type { ProductCard } from '~/types/shop'

const read = (name: string) => readFileSync(new URL(`../public/demo/${name}`, import.meta.url), 'utf8')
const files = { data: read('data.json'), panel: read('panel.json') }
const CUSTOMER = { full_name: 'رها کوهی', phone: '۰۹۱۲۱۲۳۴۵۶۷', province: 'البرز', city: 'کرج', address: 'خیابان درختی', postal_code: '3134567890' }
let shop: DemoGateway
/** The first colour and size a product has in stock. */
const choiceOf = ({ options }: Pick<ProductCard, 'options'>) => {
  const first = (kind: string) => options.find(option => option.kind === kind && option.in_stock)?.label ?? ''
  return { color: first('color'), size: first('size') }
}

beforeEach(() => {
  const kept = new Map<string, string>()
  vi.stubGlobal('localStorage', { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => kept.set(key, value) })
  vi.stubGlobal('fetch', async (url: string) => new Response(url.includes('panel') ? files.panel : files.data))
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
    const quote = await shop.quote([{ slug: product.slug, ...choiceOf(product), quantity: product.stock + 5 }])
    expect(quote.lines[0]!.quantity).toBe(product.stock)
    expect(quote.total).toBe(quote.subtotal + quote.shipping_fee)
  })
  it('can be placed, paid once and tracked with the same phone', async () => {
    const product = (await shop.products()).results.find(each => each.stock > 0)!
    const { code } = await shop.placeOrder([{ slug: product.slug, ...choiceOf(product), quantity: 1 }], CUSTOMER)
    expect((await shop.finishPayment(code, 'success')).status).toBe('paid')
    await expect(shop.finishPayment(code, 'success')).rejects.toThrow()
    expect((await shop.trackOrder(code, '09121234567')).code).toBe(code)
    await expect(shop.trackOrder(code, '09120000000')).rejects.toMatchObject({ status: 404 })
  })
})

describe('colours and sizes', () => {
  const line = (color: string, size: string, quantity = 1) => ({ slug: 'shoe', color, size, quantity })
  it('refuses a product without its choice, with a made-up one, or with one that is sold out', async () => {
    expect((await shop.quote([line('', ''), line('زیتونی', ''), line('سبز', '۴۲'), line('زیتونی', '۴۵')])).lines).toEqual([])
    expect((await shop.quote([{ slug: 'pack', color: 'آبی', size: '', quantity: 1 }])).lines).toEqual([])
  })
  it('keeps two sizes as two lines that share one stock', async () => {
    const { stock } = await shop.product('shoe')
    const { lines } = await shop.quote([line('زیتونی', '۴۲', stock - 1), line('زیتونی', '۴۳', 5)])
    expect(lines.map(({ size, quantity }) => [size, quantity])).toEqual([['۴۲', stock - 1], ['۴۳', 1]])
  })
  it('writes the choice on the order', async () => {
    const { code } = await shop.placeOrder([line('زیتونی', '۳۹')], CUSTOMER)
    expect((await shop.trackOrder(code, CUSTOMER.phone)).items[0]).toMatchObject({ color: 'زیتونی', size: '۳۹', image: expect.any(String) })
  })
})

describe('accounts', () => {
  it('lets a visitor in as a customer with orders, or as staff', async () => {
    const { phone } = DEMO_ACCOUNTS.customer
    expect((await shop.login({ phone, password: 'demo' })).is_staff).toBe(false)
    expect((await shop.myOrders()).length).toBeGreaterThan(1)
    expect((await shop.login({ phone: DEMO_ACCOUNTS.staff.phone, password: 'demo' })).is_staff).toBe(true)
  })
  it('makes no one staff by signing up', async () => {
    expect((await shop.register({ full_name: 'رها', phone: '09121234567', password: 'trail-Sang-4821' })).is_staff).toBe(false)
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
