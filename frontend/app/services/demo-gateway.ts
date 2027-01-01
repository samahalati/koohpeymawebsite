import type * as Shop from '~/types/shop'
import { storage } from '~/utils/storage'
import { normalize, toMobile } from '~/utils/persian'
import { isOffered } from '~/utils/options'
import { matches, sorted } from './demo-query'
import { DEMO_ACCOUNTS, paged, relabel, STATUS_LABELS, type DemoStore } from './demo-store'
import { ShopError, type ShopGateway } from './gateway'

const EMPTY = 'این مقدار نباید خالی باشد.'

function refuse(field: string, message: string): never {
  throw new ShopError(message, { [field]: message })
}

/** The shop without a server. Passwords are never stored. */
export class DemoGateway implements ShopGateway {
  constructor(private readonly store: DemoStore) {}

  async categories() { return (await this.store.catalogue()).categories }

  async products(query: Shop.ProductQuery = {}) {
    return paged(sorted((await this.shown()).filter(product => matches(product, query)), query.ordering), query)
  }

  async priceRange() {
    const prices = (await this.shown()).map(product => product.final_price)
    return prices.length ? { lowest: Math.min(...prices), highest: Math.max(...prices) } : { lowest: 0, highest: 0 }
  }

  async product(slug: string) {
    const product = this.found((await this.shown()).find(each => each.slug === slug)), reviews = this.store.reviewsOf(slug)
    if (!reviews.length) return product
    return { ...product, review_count: reviews.length, rating: reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length }
  }

  async reviews(slug: string) { return this.store.reviewsOf(slug) }

  async addReview(slug: string, input: Shop.ReviewInput) {
    this.filled(input)
    const author = this.signedIn().full_name
    const review = { ...input, id: Date.now(), author, created_at: new Date().toISOString() }
    this.store.saveReviews(slug, [review, ...this.store.reviewsOf(slug).filter(each => each.author !== author)])
    return review
  }

  async articles() {
    const now = new Date().toISOString()
    return (await this.store.catalogue()).articles.filter(article => article.published_at <= now)
  }

  async article(slug: string) { return this.found((await this.articles()).find(article => article.slug === slug)) }

  async quote(lines: Shop.Line[]) {
    const products = await this.shown(), { shipping } = await this.store.catalogue()
    const left = new Map(products.map(({ slug, stock }) => [slug, stock]))
    const priced = lines.flatMap(({ slug, quantity, color, size }) => {
      const product = products.find(each => each.slug === slug), count = Math.min(quantity, left.get(slug) ?? 0)
      if (!product || !count || !isOffered(product, { color, size })) return []
      left.set(slug, left.get(slug)! - count)
      return [{ product, quantity: count, color, size, total: product.final_price * count }]
    })
    const subtotal = priced.reduce((sum, line) => sum + line.total, 0)
    const fee = !priced.length || subtotal >= shipping.free_from ? 0 : shipping.fee
    return { lines: priced, subtotal, shipping_fee: fee, total: subtotal + fee, free_from: shipping.free_from }
  }

  async placeOrder(lines: Shop.Line[], customer: Shop.CheckoutInput) {
    this.filled(customer)
    const phone = this.mobile(customer.phone), quote = await this.quote(lines)
    if (!/^\d{10}$/.test(normalize(customer.postal_code).replace(/[- ]/g, ''))) refuse('postal_code', 'کد پستی ۱۰ رقم است.')
    if (!quote.lines.length) throw new ShopError('سبد خالی است.')
    const code = Array.from({ length: 10 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('')
    this.store.saveOrder({
      ...customer, code, phone, paid_at: null, tracking_code: '', status: 'pending', status_label: STATUS_LABELS.pending, created_at: new Date().toISOString(),
      subtotal: quote.subtotal, shipping_fee: quote.shipping_fee, total: quote.total,
      items: quote.lines.map(({ product, quantity, color, size }) => ({
        slug: product.slug, name: `${product.kind} ${product.name}`, unit_price: product.final_price, quantity, color, size, image: product.images[0]?.url ?? null,
      })),
    })
    return { code, payment_url: `/pay/${code}` }
  }

  async finishPayment(code: string, outcome: Shop.PaymentOutcome) {
    const order = this.found(this.store.orders().find(each => each.code === code))
    if (order.status !== 'pending') throw new ShopError('این سفارش دیگر در انتظار پرداخت نیست.')
    return this.store.saveOrder(outcome === 'success' ? { ...relabel(order, 'paid'), paid_at: new Date().toISOString() } : relabel(order, 'cancelled'))
  }

  async myOrders() {
    const { phone } = this.signedIn(), { orders } = await this.store.samples()
    return [...this.store.orders(), ...orders].filter(order => order.phone === phone)
  }

  async trackOrder(code: string, phone: string) {
    const wanted = this.mobile(phone)
    return this.found(this.store.orders().find(order => order.code === code.trim().toUpperCase() && order.phone === wanted))
  }

  async session() { return storage.read<Shop.User | null>('session', null) }

  async login({ phone }: Shop.Credentials) {
    const user = this.users().find(each => each.phone === this.mobile(phone))
    if (!user) throw new ShopError('با این شماره ثبت‌نام نشده است.')
    return this.signIn(user)
  }

  async register(registration: Shop.Registration) {
    this.filled(registration)
    const { phone, password, full_name } = registration
    const user = { phone: this.mobile(phone), full_name, is_staff: false }
    if (password.length < 8) refuse('password', 'رمز دست‌کم ۸ نویسه باشد.')
    storage.write('users', [...storage.read<Shop.User[]>('users', []).filter(each => each.phone !== user.phone), user])
    return this.signIn(user)
  }

  async logout() { storage.write('session', null) }

  async updateProfile({ full_name }: Pick<Shop.User, 'full_name'>) {
    this.filled({ full_name })
    const user = { ...this.signedIn(), full_name }
    storage.write('users', storage.read<Shop.User[]>('users', []).map(each => (each.phone === user.phone ? user : each)))
    return this.signIn(user)
  }

  async subscribe(phone: string) { this.mobile(phone) }
  async contact(message: Shop.ContactInput) {
    this.filled(message)
    const phone = this.mobile(message.phone)
    this.store.saveMessages([{ ...message, phone, id: Date.now(), is_answered: false, created_at: new Date().toISOString() }, ...this.store.messages()])
  }

  /** What the shop's own pages may see; the panel can hide a product. */
  private async shown() {
    return (await this.store.catalogue()).products.filter(product => product.is_active)
  }

  private found<T>(value: T | undefined): T {
    if (value === undefined) throw new ShopError('پیدا نشد.', {}, 404)
    return value
  }

  /** Refuse a form with empty boxes, naming each one, as the API does. */
  private filled(form: object) {
    const empty = Object.entries(form).filter(([, value]) => typeof value === 'string' && !value.trim())
    if (empty.length) throw new ShopError(EMPTY, Object.fromEntries(empty.map(([field]) => [field, EMPTY])))
  }

  private mobile(phone: string) {
    const mobile = toMobile(phone)
    return mobile ?? refuse('phone', 'شمارهٔ موبایل درست نیست. نمونه: ۰۹۱۲۳۴۵۶۷۸۹')
  }

  private signedIn() {
    const user = storage.read<Shop.User | null>('session', null)
    if (!user) throw new ShopError('اول وارد حساب شو.', {}, 403)
    return user
  }

  private signIn(user: Shop.User) {
    storage.write('session', user)
    return user
  }

  private users() { return [...Object.values(DEMO_ACCOUNTS), ...storage.read<Shop.User[]>('users', [])] }
}
