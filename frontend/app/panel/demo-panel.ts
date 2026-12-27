import type { DemoStore, DemoProduct } from '~/services/demo-store'
import { paged, relabel } from '~/services/demo-store'
import { ShopError } from '~/services/gateway'
import type * as Panel from '~/types/panel'
import type { OrderStatus } from '~/types/shop'
import { normalize } from '~/utils/persian'
import { localUrl } from '~/utils/assets'
import { LOW_STOCK, summarize } from './dashboard'
import type { PanelGateway } from './gateway'

/** The steps staff may take, as in backend/apps/orders/services.py. */
export const STEPS: Record<OrderStatus, Panel.OrderStep[]> = {
  pending: ['cancelled'], paid: ['shipped', 'cancelled'], shipped: ['delivered'], delivered: [], cancelled: [],
}

/** The panel of the preview. It works on the same store as the preview's shop, so a change shows there too. */
export class DemoPanel implements PanelGateway {
  constructor(private readonly store: DemoStore) {}

  async dashboard(days: Panel.Period) {
    const [orders, products, messages] = await Promise.all([this.allOrders(), this.allProducts(), this.allMessages()])
    return summarize(days, orders, products.map(product => this.row(product, orders)), messages)
  }

  async orders({ search = '', status, ...page }: Panel.OrderQuery) {
    return paged((await this.allOrders()).filter(order => (!status || order.status === status) && has(search, order.code, order.full_name, order.phone)), page)
  }

  async order(code: string) { return found((await this.allOrders()).find(order => order.code === code)) }

  async moveOrder(code: string, { status, tracking_code = '' }: Panel.OrderMove) {
    const order = await this.order(code)
    if (!STEPS[order.status].includes(status)) throw new ShopError('این سفارش در وضعیتی نیست که این کار را بشود کرد. صفحه را تازه کن.')
    const moved = { ...relabel(order, status), tracking_code: status === 'shipped' ? normalize(tracking_code) : order.tracking_code }
    if (this.store.orders().some(each => each.code === code)) return this.store.saveOrder(moved)
    const { orders } = await this.store.samples()
    orders[orders.findIndex(each => each.code === code)] = moved
    return moved
  }

  async products({ search = '', state, category, ...page }: Panel.ProductListQuery) {
    const orders = await this.allOrders()
    const tests: Record<Panel.ProductState, (product: Panel.ProductRow) => boolean> = {
      active: product => product.is_active, hidden: product => !product.is_active,
      low: product => product.is_active && product.stock <= LOW_STOCK, on_sale: product => product.discount_percent > 0,
    }
    const wanted = (await this.allProducts()).filter(product => (!category || product.category.slug === category) && has(search, product.name, product.kind, product.category.name))
    return paged(wanted.map(product => this.row(product, orders)).filter(row => !state || tests[state](row)), page)
  }

  async product(id: number): Promise<Panel.PanelProduct> {
    const product = await this.stored(id), { category, images, facts, ...rest } = product
    return {
      ...rest, category: category.slug, sold_count: this.row(product, await this.allOrders()).sold_count,
      images: images.map((image, i) => ({ ...image, id: i + 1 })), facts: facts.map(fact => ({ ...fact })), options: product.options.map(option => ({ ...option })),
    }
  }

  async saveProduct(fields: Partial<Panel.ProductFields>, id?: number) {
    const { products, categories } = await this.store.catalogue(), { category, ...values } = fields
    required({ name: values.name, kind: values.kind, slug: values.slug, summary: values.summary, description: values.description })
    if (values.slug && products.some(each => each.slug === values.slug && each.id !== id)) refuse('slug', 'کالای دیگری همین نشانی را دارد.')
    const labels = values.options?.map(({ kind, label }) => `${kind}/${label.trim()}`) ?? []
    if (new Set(labels).size < labels.length) refuse('options', 'یک رنگ یا سایز دو بار نوشته شده است.')
    const product: DemoProduct = id
      ? await this.stored(id)
      : Object.assign({} as DemoProduct, { id: Math.max(0, ...products.map(each => each.id)) + 1, images: [], options: [], spin: [], model_url: null, has_3d: false, rating: null, review_count: 0, is_active: true })
    Object.assign(product, values, category && { category: found(categories.find(({ slug }) => slug === category)) })
    if (product.offer_ends_at && Date.parse(product.offer_ends_at) < Date.now()) product.discount_percent = 0
    product.final_price = Math.floor(product.price * (100 - product.discount_percent) / 100)
    if (!id) products.unshift(product)
    return this.changed(product)
  }

  async deleteProduct(id: number) {
    const { products } = await this.store.catalogue(), { slug } = await this.stored(id)
    if ((await this.allOrders()).some(({ items }) => items.some(item => item.slug === slug)))
      throw new ShopError('این کالا در سفارش‌ها هست و پاک نمی‌شود. به‌جایش آن را از فروشگاه پنهان کن.')
    products.splice(products.findIndex(each => each.id === id), 1)
    await this.store.recount()
  }

  async savePhotos(id: number, photos: Panel.PhotoDraft[]) {
    const product = await this.stored(id)
    product.images = photos.map(photo => ({ url: placed(photo), is_cutout: !!photo.is_cutout }))
    return this.changed(product)
  }

  async saveSpin(id: number, frames: File[]) {
    const product = await this.stored(id)
    product.spin = frames.map(localUrl)
    return this.changed(product)
  }

  async saveModel(id: number, model: File | null) {
    const product = await this.stored(id)
    product.model_url = model && localUrl(model)
    return this.changed(product)
  }

  async categories(): Promise<Panel.PanelCategory[]> {
    return (await this.store.catalogue()).categories.map((category, i) => ({
      ...category, id: i + 1, position: i, stories: category.stories.map(({ image, caption }, n) => ({ id: n + 1, url: image, caption })),
    }))
  }

  async saveCategory(fields: Panel.CategoryFields, image?: File, id?: number) {
    const { categories } = await this.store.catalogue(), { position, ...values } = fields
    required({ name: values.name, slug: values.slug })
    if (categories.some((each, i) => each.slug === values.slug && i + 1 !== id)) refuse('slug', 'دستهٔ دیگری همین نشانی را دارد.')
    if (!id && !image) throw new ShopError('عکس دسته را انتخاب کن.', { file: 'عکس دسته را انتخاب کن.' })
    const category = id ? found(categories[id - 1]) : { ...values, image: '', picture: null, product_count: 0, stories: [] }
    Object.assign(category, values, image && { image: localUrl(image) })
    const others = categories.filter(each => each !== category)
    categories.splice(0, categories.length, ...others.toSpliced(position, 0, category))
    return found((await this.categories()).find(({ slug }) => slug === values.slug))
  }

  async saveStories(id: number, stories: Panel.PhotoDraft[]) {
    const category = found((await this.store.catalogue()).categories[id - 1])
    category.stories = stories.map(story => ({ image: placed(story), caption: story.caption ?? '' }))
    return found((await this.categories())[id - 1])
  }

  async deleteCategory(id: number) {
    const { categories, products } = await this.store.catalogue(), category = found(categories[id - 1])
    if (products.some(product => product.category === category)) throw new ShopError('این دسته کالا دارد. اول کالاهایش را به دستهٔ دیگری ببر.')
    categories.splice(id - 1, 1)
  }

  async articles() { return (await this.store.catalogue()).articles.toSorted((a, b) => b.published_at.localeCompare(a.published_at)) }
  async article(id: number) { return { ...found((await this.articles()).find(each => each.id === id)) } }

  async saveArticle(fields: Panel.ArticleFields, cover?: File, id?: number) {
    const { articles } = await this.store.catalogue()
    required({ title: fields.title, slug: fields.slug, excerpt: fields.excerpt, body: fields.body })
    if (articles.some(each => each.slug === fields.slug && each.id !== id)) refuse('slug', 'نوشتهٔ دیگری همین نشانی را دارد.')
    if (!id && !cover) throw new ShopError('عکس نوشته را انتخاب کن.', { file: 'عکس نوشته را انتخاب کن.' })
    const article = id ? found(articles.find(each => each.id === id)) : { ...fields, cover: '', id: Math.max(0, ...articles.map(each => each.id)) + 1 }
    Object.assign(article, fields, cover && { cover: localUrl(cover) })
    if (!id) articles.push(article)
    articles.sort((a, b) => b.published_at.localeCompare(a.published_at))
    return { ...article }
  }

  async deleteArticle(id: number) {
    const { articles } = await this.store.catalogue()
    articles.splice(articles.findIndex(each => each.id === id), 1)
  }

  async messages({ is_answered: wanted, ...page }: Panel.ListQuery & { is_answered?: boolean }) {
    const all = (await this.allMessages()).filter(({ is_answered }) => wanted === undefined || is_answered === wanted)
    return paged(all.sort((a, b) => Number(a.is_answered) - Number(b.is_answered) || b.created_at.localeCompare(a.created_at)), page)
  }

  async markAnswered(id: number, is_answered: boolean) {
    const own = this.store.messages(), message = found([...own, ...(await this.store.samples()).messages].find(each => each.id === id))
    Object.assign(message, { is_answered })
    this.store.saveMessages(own)
    return { ...message }
  }

  async deleteMessage(id: number) {
    const samples = await this.store.samples()
    samples.messages = samples.messages.filter(each => each.id !== id)
    this.store.saveMessages(this.store.messages().filter(each => each.id !== id))
  }

  async reviews(query: Panel.ListQuery) {
    const all = (await this.allProducts()).flatMap(({ name, slug }) => this.store.reviewsOf(slug).map(review => ({ ...review, product: name, slug })))
    return paged(all.sort((a, b) => b.created_at.localeCompare(a.created_at)), query)
  }

  async deleteReview(id: number) {
    for (const { slug } of await this.allProducts()) {
      const reviews = this.store.reviewsOf(slug), kept = reviews.filter(each => each.id !== id)
      if (kept.length < reviews.length) this.store.saveReviews(slug, kept)
    }
  }

  async customers({ search = '', ...page }: Panel.ListQuery) {
    const people = Map.groupBy(await this.allOrders(), ({ phone }) => phone)
    const rows = [...people].map(([phone, orders]) => {
      const { full_name, city, created_at } = orders[0]!, paid = orders.filter(isSold)
      return { phone, full_name, city, orders: paid.length, spent: paid.reduce((sum, { total }) => sum + total, 0), last_order_at: created_at }
    })
    return paged(rows.filter(row => has(search, row.full_name, row.phone)).sort((a, b) => b.spent - a.spent), page)
  }

  private async allOrders() {
    return [...this.store.orders(), ...(await this.store.samples()).orders].sort((a, b) => b.created_at.localeCompare(a.created_at))
  }

  private async allMessages() { return [...this.store.messages(), ...(await this.store.samples()).messages] }
  private async allProducts() { return (await this.store.catalogue()).products }
  private async stored(id: number) { return found((await this.allProducts()).find(each => each.id === id)) }

  private async changed(product: DemoProduct) {
    product.has_3d = !!product.model_url || product.spin.length > 0
    await this.store.recount()
    return this.product(product.id)
  }

  private row(product: DemoProduct, orders: Panel.OrderDetail[]): Panel.ProductRow {
    const sold = orders.filter(isSold).flatMap(({ items }) => items).filter(({ slug }) => slug === product.slug)
    return {
      ...product, category: product.category.name, image: product.images[0]?.url ?? null,
      sold_count: sold.reduce((sum, { quantity }) => sum + quantity, 0),
    }
  }
}

const isSold = ({ paid_at, status }: Panel.OrderDetail) => !!paid_at && status !== 'cancelled'

const has = (search: string, ...texts: string[]) => normalize(search).split(' ').every(word => normalize(texts.join(' ')).includes(word))

const placed = ({ file, url }: Panel.PhotoDraft) => (file ? localUrl(file) : url)

function found<T>(value: T | undefined): T {
  if (value === undefined) throw new ShopError('پیدا نشد.', {}, 404)
  return value
}

function refuse(field: string, message: string): never {
  throw new ShopError(message, { [field]: message })
}

/** Refuse empty texts, naming each one, as the API does. Fields that are not part of the change are undefined. */
function required(texts: Record<string, string | undefined>) {
  const empty = Object.entries(texts).filter(([, text]) => text !== undefined && !text.trim()).map(([name]) => [name, 'این مقدار نباید خالی باشد.'])
  if (empty.length) throw new ShopError('این مقدار نباید خالی باشد.', Object.fromEntries(empty))
}
