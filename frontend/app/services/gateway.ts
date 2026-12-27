import type * as Shop from '~/types/shop'

/** Everything the pages ask of the shop. They never know whether Django or the static preview answers. */
export interface ShopGateway {
  categories(): Promise<Shop.Category[]>
  products(query?: Shop.ProductQuery): Promise<Shop.Page<Shop.ProductCard>>
  priceRange(): Promise<Shop.PriceRange>
  product(slug: string): Promise<Shop.Product>
  reviews(slug: string): Promise<Shop.Review[]>
  addReview(slug: string, review: Shop.ReviewInput): Promise<Shop.Review>
  articles(): Promise<Shop.Article[]>
  article(slug: string): Promise<Shop.FullArticle>

  quote(lines: Shop.Line[]): Promise<Shop.Quote>
  placeOrder(lines: Shop.Line[], customer: Shop.CheckoutInput): Promise<Shop.PlacedOrder>
  finishPayment(code: string, outcome: Shop.PaymentOutcome): Promise<Shop.Order>
  myOrders(): Promise<Shop.Order[]>
  trackOrder(code: string, phone: string): Promise<Shop.Order>

  session(): Promise<Shop.User | null>
  login(credentials: Shop.Credentials): Promise<Shop.User | null>
  register(registration: Shop.Registration): Promise<Shop.User | null>
  logout(): Promise<void>
  updateProfile(profile: Pick<Shop.User, 'full_name'>): Promise<Shop.User>

  subscribe(phone: string): Promise<void>
  contact(message: Shop.ContactInput): Promise<void>
}

/** A refusal the visitor can act on. `fields` holds one message per form field. */
export class ShopError extends Error {
  constructor(message: string, readonly fields: Record<string, string> = {}, readonly status = 400) {
    super(message)
  }
}
