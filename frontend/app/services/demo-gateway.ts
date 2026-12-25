import type * as Shop from '~/types/shop'
import { storage } from '~/utils/storage'
import { normalize, toMobile } from '~/utils/persian'
import { matches, sorted } from './demo-query'
import { ShopError, type ShopGateway } from './gateway'

interface DemoData {
  categories: Shop.Category[]
  products: Shop.Product[]
  articles: Shop.FullArticle[]
  shipping: { fee: number, free_from: number }
}
type StoredOrder = Shop.Order & { phone: string }

const STATUS_LABELS: Record<Shop.OrderStatus, string> = {
  pending: 'در انتظار پرداخت', paid: 'پرداخت‌شده', shipped: 'ارسال‌شده', delivered: 'تحویل‌شده', cancelled: 'لغوشده',
}

const EMPTY = 'این مقدار نباید خالی باشد.'

function refuse(field: string, message: string): never {
  throw new ShopError(message, { [field]: message })
}

/**
 * The shop without a server: the catalogue comes from a file that Django exported, and whatever the
 * visitor does stays in this browser. Passwords are never stored.
 */
export class DemoGateway implements ShopGateway {
  private data?: Promise<DemoData>

  constructor(private readonly source: string) {}

  async categories() { return (await this.load()).categories }

  async products(query: Shop.ProductQuery = {}) {
    const { page = 1, page_size: size = 12 } = query
    const found = sorted((await this.load()).products.filter(product => matches(product, query)), query.ordering)
    return { count: found.length, page, pages: Math.max(1, Math.ceil(found.length / size)), results: found.slice((page - 1) * size, page * size) }
  }

  async product(slug: string) {
    const product = this.found((await this.load()).products.find(each => each.slug === slug)), reviews = this.reviewsOf(slug)
    if (!reviews.length) return product
    return { ...product, review_count: reviews.length, rating: reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length }
  }

  async reviews(slug: string) { return this.reviewsOf(slug) }

  async addReview(slug: string, input: Shop.ReviewInput) {
    this.filled(input)
    const author = this.signedIn().full_name
    const review = { ...input, id: Date.now(), author, created_at: new Date().toISOString() }
    storage.write(`reviews.${slug}`, [review, ...this.reviewsOf(slug).filter(each => each.author !== author)])
    return review
  }

  async articles() { return (await this.load()).articles }
  async article(slug: string) { return this.found((await this.articles()).find(article => article.slug === slug)) }

  async quote(lines: Shop.Line[]) {
    const { products, shipping } = await this.load()
    const priced = lines.flatMap(({ slug, quantity }) => {
      const product = products.find(each => each.slug === slug), count = Math.min(quantity, product?.stock ?? 0)
      return product && count > 0 ? [{ product, quantity: count, total: product.final_price * count }] : []
    })
    const subtotal = priced.reduce((sum, line) => sum + line.total, 0)
    const fee = !priced.length || subtotal >= shipping.free_from ? 0 : shipping.fee
    return { lines: priced, subtotal, shipping_fee: fee, total: subtotal + fee }
  }

  async placeOrder(lines: Shop.Line[], customer: Shop.CheckoutInput) {
    this.filled(customer)
    const phone = this.mobile(customer.phone), quote = await this.quote(lines)
    if (!/^\d{10}$/.test(normalize(customer.postal_code).replace(/[- ]/g, ''))) refuse('postal_code', 'کد پستی ۱۰ رقم است.')
    if (!quote.lines.length) throw new ShopError('سبد خالی است.')
    const code = Array.from({ length: 10 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('')
    this.saveOrder({
      code, phone, status: 'pending', status_label: STATUS_LABELS.pending, created_at: new Date().toISOString(),
      full_name: customer.full_name, city: customer.city, subtotal: quote.subtotal, shipping_fee: quote.shipping_fee, total: quote.total,
      items: quote.lines.map(({ product, quantity }) => ({
        slug: product.slug, name: `${product.kind} ${product.name}`, unit_price: product.final_price, quantity,
      })),
    })
    return { code, payment_url: `/pay/${code}` }
  }

  async finishPayment(code: string, outcome: Shop.PaymentOutcome) {
    const order = this.found(this.orders().find(each => each.code === code))
    if (order.status !== 'pending') throw new ShopError('این سفارش دیگر در انتظار پرداخت نیست.')
    const status = outcome === 'success' ? 'paid' : 'cancelled'
    return this.saveOrder({ ...order, status, status_label: STATUS_LABELS[status] })
  }

  async myOrders() {
    const { phone } = this.signedIn()
    return this.orders().filter(order => order.phone === phone)
  }

  async trackOrder(code: string, phone: string) {
    const wanted = this.mobile(phone)
    return this.found(this.orders().find(order => order.code === code.trim().toUpperCase() && order.phone === wanted))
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
    const user = { phone: this.mobile(phone), full_name }
    if (password.length < 8) refuse('password', 'رمز دست‌کم ۸ نویسه باشد.')
    storage.write('users', [...this.users().filter(each => each.phone !== user.phone), user])
    return this.signIn(user)
  }

  async logout() { storage.write('session', null) }

  async updateProfile({ full_name }: Pick<Shop.User, 'full_name'>) {
    this.filled({ full_name })
    const user = { ...this.signedIn(), full_name }
    storage.write('users', this.users().map(each => (each.phone === user.phone ? user : each)))
    return this.signIn(user)
  }

  async subscribe(phone: string) { this.mobile(phone) }
  async contact(message: Shop.ContactInput) {
    this.filled(message)
    this.mobile(message.phone)
  }

  private load() {
    this.data ??= fetch(this.source).then(response => response.json() as Promise<DemoData>).then((data) => {
      // the exported date grows old, so the weekly offer always ends on the coming Friday
      const friday = new Date()
      friday.setDate(friday.getDate() + ((5 - friday.getDay() + 7) % 7))
      friday.setHours(23, 59, 59, 0)
      for (const product of data.products) if (product.offer_ends_at) product.offer_ends_at = friday.toISOString()
      return data
    })
    return this.data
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

  private saveOrder(order: StoredOrder): Shop.Order {
    storage.write('orders', [order, ...this.orders().filter(each => each.code !== order.code)])
    return order
  }

  private users() { return storage.read<Shop.User[]>('users', []) }
  private orders() { return storage.read<StoredOrder[]>('orders', []) }
  private reviewsOf(slug: string) { return storage.read<Shop.Review[]>(`reviews.${slug}`, []) }
}
