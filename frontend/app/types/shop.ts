/** Shapes of the Django API. They mirror the serializers in backend/apps. */
export interface CategoryLink { slug: string, name: string }
export interface Category extends CategoryLink { icon: string, image: string, picture: string | null, product_count: number, stories: { image: string, caption: string }[] }
export interface ProductImage { url: string, is_cutout: boolean }

export interface ProductCard {
  slug: string
  name: string
  kind: string
  summary: string
  category: CategoryLink
  images: ProductImage[]
  model_url: string | null
  has_3d: boolean
  price: number
  final_price: number
  discount_percent: number
  offer_ends_at: string | null
  stock: number
  rating: number | null
  review_count: number
  options: ProductOption[]
}
export interface Product extends ProductCard { description: string, facts: { label: string, value: string }[], spin: string[] }

export interface ProductQuery {
  category?: string
  search?: string
  ordering?: '-newest' | '-popular' | 'price' | '-price'
  on_sale?: boolean
  weekly_offer?: boolean
  has_3d?: boolean
  min_price?: number
  max_price?: number
  slugs?: string
  page?: number
  page_size?: number
}
/** The cheapest and the dearest thing in the shop, for the ends of the price filter. */
export interface PriceRange { lowest: number, highest: number }
export interface Page<T> { count: number, page: number, pages: number, results: T[] }

export interface Review { id: number, author: string, rating: number, body: string, created_at: string }
export interface ReviewInput { rating: number, body: string }

export interface Article { slug: string, title: string, excerpt: string, cover: string, published_at: string }
export interface FullArticle extends Article { body: string }

/** A colour or a size the buyer has to choose. */
export interface ProductOption { kind: 'color' | 'size', label: string, swatch: string, in_stock: boolean }
/** What was chosen; empty where the product has nothing to choose. */
export interface Choice { color: string, size: string }

export interface Line extends Choice { slug: string, quantity: number }
export interface Quote {
  lines: (Choice & { product: ProductCard, quantity: number, total: number })[]
  subtotal: number
  shipping_fee: number
  total: number
  /** From this sum of goods on, sending is free. */
  free_from: number
}

export interface CheckoutInput {
  full_name: string
  phone: string
  province: string
  city: string
  address: string
  postal_code: string
}
export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled'
export interface Order {
  code: string
  status: OrderStatus
  status_label: string
  created_at: string
  full_name: string
  city: string
  items: (Choice & { slug: string, name: string, unit_price: number, quantity: number, image: string | null })[]
  subtotal: number
  shipping_fee: number
  total: number
  tracking_code: string
}
export interface PlacedOrder { code: string, payment_url: string }
export type PaymentOutcome = 'success' | 'cancel'

export interface User { phone: string, full_name: string, is_staff: boolean }
export interface Session { user: User | null, csrf_token: string }
export interface Credentials { phone: string, password: string }
export interface Registration extends Credentials { full_name: string }
export interface ContactInput { name: string, phone: string, message: string }
