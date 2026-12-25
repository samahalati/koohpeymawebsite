import type { ApiClient } from '~/services/api-client'
import type * as Panel from '~/types/panel'
import type { Page } from '~/types/shop'
import type { PanelGateway } from './gateway'

export class HttpPanel implements PanelGateway {
  constructor(private readonly api: ApiClient) {}

  dashboard(days: Panel.Period) { return this.get<Panel.Dashboard>('dashboard', { days }) }

  orders(query: Panel.OrderQuery) { return this.get<Page<Panel.OrderRow>>('orders', query) }
  order(code: string) { return this.get<Panel.OrderDetail>(`orders/${code}`) }
  moveOrder(code: string, move: Panel.OrderMove) { return this.api.send<Panel.OrderDetail>(`panel/orders/${code}/move`, move) }

  products(query: Panel.ProductListQuery) { return this.get<Page<Panel.ProductRow>>('products', query) }
  product(id: number) { return this.get<Panel.PanelProduct>(`products/${id}`) }
  saveProduct(fields: Partial<Panel.ProductFields>, id?: number) { return this.save<Panel.PanelProduct>('products', fields, id) }
  deleteProduct(id: number) { return this.remove(`products/${id}`) }
  savePhotos(id: number, photos: Panel.PhotoDraft[]) { return this.arrange<Panel.PanelProduct>(`products/${id}/images`, photos, ({ is_cutout }) => ({ is_cutout })) }
  saveSpin(id: number, frames: File[]) { return this.put<Panel.PanelProduct>(`products/${id}/spin`, { files: frames }) }
  saveModel(id: number, model: File | null) { return this.put<Panel.PanelProduct>(`products/${id}/model`, { file: model ?? [] }) }

  categories() { return this.get<Panel.PanelCategory[]>('categories') }
  saveCategory(fields: Panel.CategoryFields, image?: File, id?: number) { return this.saveWithPicture<Panel.PanelCategory>('categories', fields, image, id) }
  saveStories(id: number, stories: Panel.PhotoDraft[]) { return this.arrange<Panel.PanelCategory>(`categories/${id}/stories`, stories, ({ caption }) => ({ caption })) }
  deleteCategory(id: number) { return this.remove(`categories/${id}`) }

  articles() { return this.get<Panel.PanelArticle[]>('articles') }
  article(id: number) { return this.get<Panel.PanelArticle>(`articles/${id}`) }
  saveArticle(fields: Panel.ArticleFields, cover?: File, id?: number) { return this.saveWithPicture<Panel.PanelArticle>('articles', fields, cover, id) }
  deleteArticle(id: number) { return this.remove(`articles/${id}`) }

  messages(query: Panel.ListQuery) { return this.get<Page<Panel.Message>>('messages', query) }
  markAnswered(id: number, is_answered: boolean) { return this.save<Panel.Message>('messages', { is_answered }, id) }
  deleteMessage(id: number) { return this.remove(`messages/${id}`) }
  reviews(query: Panel.ListQuery) { return this.get<Page<Panel.PanelReview>>('reviews', query) }
  deleteReview(id: number) { return this.remove(`reviews/${id}`) }
  customers(query: Panel.ListQuery) { return this.get<Page<Panel.Customer>>('customers', query) }

  private get<T>(path: string, query?: object) {
    return this.api.get<T>(`panel/${path}`, query)
  }

  private save<T>(path: string, fields: object, id?: number) {
    return id ? this.api.send<T>(`panel/${path}/${id}`, fields, 'PATCH') : this.api.send<T>(`panel/${path}`, fields)
  }

  private async remove(path: string) {
    await this.api.send(`panel/${path}`, {}, 'DELETE')
  }

  private put<T>(path: string, parts: Record<string, string | File | File[]>) {
    return this.api.send<T>(`panel/${path}`, form(parts), 'PUT')
  }

  /** A new row needs its picture at once; an existing one gets a new picture in a second step. */
  private async saveWithPicture<T>(path: string, fields: object, picture?: File, id?: number) {
    if (!id) return this.api.send<T>(`panel/${path}`, form({ ...stringified(fields), ...(picture && { file: picture }) }))
    const saved = await this.save<T>(path, fields, id)
    return picture ? this.put<T>(`${path}/${id}/image`, { file: picture }) : saved
  }

  private arrange<T>(path: string, photos: Panel.PhotoDraft[], details: (photo: Panel.PhotoDraft) => object) {
    const files = photos.flatMap(({ file }) => file ?? [])
    const layout = photos.map(photo => ({ ...(photo.file ? { file: files.indexOf(photo.file) } : { id: photo.id }), ...details(photo) }))
    return this.put<T>(path, { layout: JSON.stringify(layout), files })
  }
}

const stringified = (fields: object) => Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, String(value)]))

function form(parts: Record<string, string | File | File[]>) {
  const body = new FormData()
  for (const [name, value] of Object.entries(parts)) for (const each of [value].flat()) body.append(name, each)
  return body
}
