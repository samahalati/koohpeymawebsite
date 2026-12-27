import type { Choice, Order, OrderStatus, ProductOption } from './shop'

/** Shapes of /api/panel. They mirror backend/apps/panel/serializers.py. */
export interface Compared { value: number, previous: number }
/** `before` is what the same day of the period before sold. */
export interface Day { day: string, sales: number, orders: number, before: number }
export interface TopProduct { id: number, name: string, kind: string, image: string | null, quantity: number, sales: number }
export interface PackedItem extends Choice { name: string, quantity: number, image: string | null }
/** A paid order that has not been sent yet. */
export interface WaitingOrder {
  code: string
  full_name: string
  city: string
  total: number
  paid_at: string
  items: PackedItem[]
}
export interface Todo { to_ship: number, messages: number, low_stock: number }
export type Period = 7 | 30 | 90
export interface Dashboard {
  days: Period
  sales: Compared
  orders: Compared
  basket: Compared
  customers: Compared
  series: Day[]
  top_products: TopProduct[]
  todo: Todo
  waiting: WaitingOrder[]
  /** The oldest ones without an answer. */
  messages: Message[]
  low_stock: ProductRow[]
  latest_orders: OrderRow[]
}

export interface OrderRow {
  code: string
  status: OrderStatus
  status_label: string
  full_name: string
  phone: string
  city: string
  total: number
  created_at: string
  items: PackedItem[]
}
export interface OrderDetail extends Order { phone: string, province: string, address: string, postal_code: string, paid_at: string | null }
export type OrderStep = 'shipped' | 'delivered' | 'cancelled'
export interface OrderMove { status: OrderStep, tracking_code?: string }

export interface ProductRow {
  id: number
  slug: string
  name: string
  kind: string
  category: string
  image: string | null
  price: number
  final_price: number
  discount_percent: number
  stock: number
  sold_count: number
  is_active: boolean
  has_3d: boolean
}
export interface Fact { label: string, value: string }
/** What the editor changes about a product, apart from its photos and 3D view. */
export interface ProductFields {
  slug: string
  name: string
  kind: string
  category: string
  summary: string
  description: string
  price: number
  discount_percent: number
  offer_ends_at: string | null
  stock: number
  is_active: boolean
  facts: Fact[]
  /** For a model with colours, in the order the file holds them. */
  options: ProductOption[]
}
export interface PanelProduct extends ProductFields {
  id: number
  sold_count: number
  images: PanelImage[]
  spin: string[]
  model_url: string | null
}
export interface PanelImage { id: number, url: string, is_cutout: boolean }
export interface PanelStory { id: number, url: string, caption: string }

/** One photo in an editor: stored (`id`) or just chosen (`file`). Its place in the list is its place in the shop. */
export interface PhotoDraft { id?: number, file?: File, url: string, is_cutout?: boolean, caption?: string }

export interface CategoryFields { name: string, slug: string, icon: string, position: number }
export interface PanelCategory extends CategoryFields { id: number, image: string, product_count: number, stories: PanelStory[] }

export interface ArticleFields { title: string, slug: string, excerpt: string, body: string, published_at: string }
export interface PanelArticle extends ArticleFields { id: number, cover: string }

export interface Message { id: number, name: string, phone: string, message: string, is_answered: boolean, created_at: string }
export interface PanelReview { id: number, product: string, slug: string, author: string, rating: number, body: string, created_at: string }
export interface Customer { phone: string, full_name: string, city: string, orders: number, spent: number, last_order_at: string }

export type ProductState = 'active' | 'hidden' | 'low' | 'on_sale'
export interface ListQuery { search?: string, page?: number, page_size?: number }
export interface OrderQuery extends ListQuery { status?: OrderStatus }
export interface ProductListQuery extends ListQuery { state?: ProductState, category?: string }
