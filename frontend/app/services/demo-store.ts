import type * as Panel from '~/types/panel'
import type * as Shop from '~/types/shop'
import { storage } from '~/utils/storage'

export interface DemoProduct extends Shop.Product { id: number, is_active: boolean }
export interface DemoArticle extends Shop.FullArticle { id: number }
export interface DemoData {
  categories: Shop.Category[]
  products: DemoProduct[]
  articles: DemoArticle[]
  shipping: { fee: number, free_from: number }
}
export interface DemoSamples { orders: Panel.OrderDetail[], messages: Panel.Message[] }

/** Two people the preview knows by phone, as a server would. The customer is the one with the most sample orders. */
export const DEMO_ACCOUNTS = {
  customer: { phone: '09000000075', full_name: 'مشتری نمونه ۷۵', is_staff: false },
  staff: { phone: '09000000001', full_name: 'مدیر نمونه', is_staff: true },
} satisfies Record<string, Shop.User>

export const STATUS_LABELS: Record<Shop.OrderStatus, string> = {
  pending: 'در انتظار پرداخت', paid: 'پرداخت‌شده', shipped: 'ارسال‌شده', delivered: 'تحویل‌شده', cancelled: 'لغوشده',
}

/**
 * The database of the preview without a server. The catalogue comes from a file that Django exported and
 * is edited in memory, so a reload brings it back; what a visitor does as a customer stays in this browser.
 */
export class DemoStore {
  private data?: Promise<DemoData>
  private sampleData?: Promise<DemoSamples>

  /** `folder` is where Django's `export_demo` put its files. */
  constructor(private readonly folder: string) {}

  catalogue() {
    return this.data ??= this.read<DemoData>('data.json').then((data) => {
      // the exported date grows old, so the weekly offer always ends on the coming Friday
      const friday = new Date()
      friday.setDate(friday.getDate() + ((5 - friday.getDay() + 7) % 7))
      friday.setHours(23, 59, 59, 0)
      data.products.forEach((product, i) => {
        Object.assign(product, {
          id: i + 1, is_active: true,
          // one object per category, so renaming it shows everywhere
          category: data.categories.find(({ slug }) => slug === product.category.slug) ?? product.category,
          offer_ends_at: product.offer_ends_at && friday.toISOString(),
        })
      })
      data.articles.forEach((article, i) => { article.id = i + 1 })
      return data
    })
  }

  /** The made-up orders behind the panel's charts, moved so that the newest was placed just now. */
  samples() {
    return this.sampleData ??= this.read<DemoSamples>('panel.json').then(({ orders, messages }) => {
      const age = Date.now() - Math.max(...orders.map(order => Date.parse(order.created_at)))
      const later = (iso: string) => new Date(Date.parse(iso) + age).toISOString()
      return {
        orders: orders.map(order => ({ ...order, created_at: later(order.created_at), paid_at: order.paid_at && later(order.paid_at) })),
        messages: messages.map(message => ({ ...message, created_at: later(message.created_at) })),
      }
    })
  }

  /** After the catalogue changed: how many products each category shows, and with which photo. */
  async recount() {
    const { categories, products } = await this.catalogue()
    for (const category of categories) {
      const shown = products.filter(product => product.is_active && product.category === category)
      category.product_count = shown.length
      category.picture = shown.find(({ images }) => images.length)?.images[0]!.url ?? null
    }
  }

  orders() { return storage.read<Panel.OrderDetail[]>('orders', []) }
  saveOrder(order: Panel.OrderDetail) {
    storage.write('orders', [order, ...this.orders().filter(({ code }) => code !== order.code)])
    return order
  }

  messages() { return storage.read<Panel.Message[]>('messages', []) }
  saveMessages(messages: Panel.Message[]) { storage.write('messages', messages) }

  reviewsOf(slug: string) { return storage.read<Shop.Review[]>(`reviews.${slug}`, []) }
  saveReviews(slug: string, reviews: Shop.Review[]) { storage.write(`reviews.${slug}`, reviews) }

  private async read<T>(file: string) {
    return (await fetch(`${this.folder}/${file}`)).json() as Promise<T>
  }
}

export function relabel<T extends Shop.Order>(order: T, status: Shop.OrderStatus): T {
  return { ...order, status, status_label: STATUS_LABELS[status] }
}

export function paged<T>(rows: T[], { page = 1, page_size: size = 12 }: { page?: number, page_size?: number }): Shop.Page<T> {
  return { count: rows.length, page, pages: Math.max(1, Math.ceil(rows.length / size)), results: rows.slice((page - 1) * size, page * size) }
}
