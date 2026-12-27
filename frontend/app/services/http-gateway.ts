import type * as Shop from '~/types/shop'
import type { ApiClient } from './api-client'
import type { ShopGateway } from './gateway'

export class HttpGateway implements ShopGateway {
  constructor(private readonly api: ApiClient) {}

  categories() { return this.api.get<Shop.Category[]>('categories') }
  priceRange() { return this.api.get<Shop.PriceRange>('products/price-range') }
  products(query: Shop.ProductQuery = {}) { return this.api.get<Shop.Page<Shop.ProductCard>>('products', query) }
  product(slug: string) { return this.api.get<Shop.Product>(`products/${slug}`) }
  reviews(slug: string) { return this.api.get<Shop.Review[]>(`products/${slug}/reviews`) }
  addReview(slug: string, review: Shop.ReviewInput) { return this.api.send<Shop.Review>(`products/${slug}/reviews`, review) }
  articles() { return this.api.get<Shop.Article[]>('articles') }
  article(slug: string) { return this.api.get<Shop.FullArticle>(`articles/${slug}`) }

  quote(lines: Shop.Line[]) { return this.api.send<Shop.Quote>('orders/quote', { lines }) }
  placeOrder(lines: Shop.Line[], customer: Shop.CheckoutInput) { return this.api.send<Shop.PlacedOrder>('orders', { ...customer, lines }) }
  finishPayment(code: string, outcome: Shop.PaymentOutcome) { return this.api.send<Shop.Order>(`orders/${code}/payment`, { outcome }) }
  myOrders() { return this.api.get<Shop.Order[]>('orders/mine') }
  trackOrder(code: string, phone: string) { return this.api.send<Shop.Order>('orders/track', { code, phone }) }

  async session() { return this.api.remember(await this.api.get<Shop.Session>('auth/session')) }
  async login(credentials: Shop.Credentials) { return this.api.remember(await this.api.send<Shop.Session>('auth/login', credentials)) }
  async register(registration: Shop.Registration) { return this.api.remember(await this.api.send<Shop.Session>('auth/register', registration)) }
  updateProfile(profile: Pick<Shop.User, 'full_name'>) { return this.api.send<Shop.User>('auth/profile', profile, 'PATCH') }

  async logout() {
    await this.api.send('auth/logout')
    this.api.forget()
  }

  subscribe(phone: string) { return this.api.send<undefined>('newsletter', { phone }) }
  async contact(message: Shop.ContactInput) { await this.api.send('contact', message) }
}
