import type { $Fetch, NitroFetchRequest } from 'nitropack'
import type * as Shop from '~/types/shop'
import { ShopError, type ShopGateway } from './gateway'

type Method = 'GET' | 'POST' | 'PATCH'

export class HttpGateway implements ShopGateway {
  private csrfToken = ''

  constructor(private readonly fetcher: $Fetch<unknown, NitroFetchRequest>) {}

  categories() { return this.get<Shop.Category[]>('categories') }
  products(query: Shop.ProductQuery = {}) { return this.get<Shop.Page<Shop.ProductCard>>('products', query) }
  product(slug: string) { return this.get<Shop.Product>(`products/${slug}`) }
  reviews(slug: string) { return this.get<Shop.Review[]>(`products/${slug}/reviews`) }
  addReview(slug: string, review: Shop.ReviewInput) { return this.send<Shop.Review>(`products/${slug}/reviews`, review) }
  articles() { return this.get<Shop.Article[]>('articles') }
  article(slug: string) { return this.get<Shop.FullArticle>(`articles/${slug}`) }

  quote(lines: Shop.Line[]) { return this.send<Shop.Quote>('orders/quote', { lines }) }
  placeOrder(lines: Shop.Line[], customer: Shop.CheckoutInput) { return this.send<Shop.PlacedOrder>('orders', { ...customer, lines }) }
  finishPayment(code: string, outcome: Shop.PaymentOutcome) { return this.send<Shop.Order>(`orders/${code}/payment`, { outcome }) }
  myOrders() { return this.get<Shop.Order[]>('orders/mine') }
  trackOrder(code: string, phone: string) { return this.send<Shop.Order>('orders/track', { code, phone }) }

  async session() { return this.remember(await this.get<Shop.Session>('auth/session')) }
  async login(credentials: Shop.Credentials) { return this.remember(await this.send<Shop.Session>('auth/login', credentials)) }
  async register(registration: Shop.Registration) { return this.remember(await this.send<Shop.Session>('auth/register', registration)) }
  updateProfile(profile: Pick<Shop.User, 'full_name'>) { return this.send<Shop.User>('auth/profile', profile, 'PATCH') }

  async logout() {
    await this.send('auth/logout')
    this.csrfToken = ''
  }

  subscribe(phone: string) { return this.send<undefined>('newsletter', { phone }) }
  async contact(message: Shop.ContactInput) { await this.send('contact', message) }

  private remember({ user, csrf_token }: Shop.Session) {
    this.csrfToken = csrf_token
    return user
  }

  private get<T>(path: string, query?: object) {
    return this.request<T>('GET', path, { query })
  }

  /** Django refuses writes without its token, so the first write fetches one. */
  private async send<T>(path: string, body: object = {}, method: Method = 'POST') {
    if (!this.csrfToken) await this.session()
    return this.request<T>(method, path, { body, headers: { 'X-CSRFToken': this.csrfToken } })
  }

  private async request<T>(method: Method, path: string, options: { query?: object, body?: object, headers?: Record<string, string> }) {
    try {
      return await this.fetcher<T>(`/api/${path}`, { method, ...options }) as T
    }
    catch (error) {
      const { status = 0, data } = error as { status?: number, data?: { message?: string, fields?: Record<string, string> } }
      throw new ShopError(data?.message ?? 'ارتباط با فروشگاه برقرار نشد. دوباره امتحان کن.', data?.fields, status)
    }
  }
}
