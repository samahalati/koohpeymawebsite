import type * as Panel from '~/types/panel'
import type { Page } from '~/types/shop'

/** Everything the panel's pages ask for. Django checks on every call that the person may do it. */
export interface PanelGateway {
  dashboard(days: Panel.Period): Promise<Panel.Dashboard>

  orders(query: Panel.OrderQuery): Promise<Page<Panel.OrderRow>>
  order(code: string): Promise<Panel.OrderDetail>
  moveOrder(code: string, move: Panel.OrderMove): Promise<Panel.OrderDetail>

  products(query: Panel.ProductListQuery): Promise<Page<Panel.ProductRow>>
  product(id: number): Promise<Panel.PanelProduct>
  /** Without an id a new product is made. */
  saveProduct(fields: Partial<Panel.ProductFields>, id?: number): Promise<Panel.PanelProduct>
  deleteProduct(id: number): Promise<void>
  savePhotos(id: number, photos: Panel.PhotoDraft[]): Promise<Panel.PanelProduct>
  /** The photos of one full turn, in order. An empty list removes the turn. */
  saveSpin(id: number, frames: File[]): Promise<Panel.PanelProduct>
  saveModel(id: number, model: File | null): Promise<Panel.PanelProduct>

  categories(): Promise<Panel.PanelCategory[]>
  saveCategory(fields: Panel.CategoryFields, image?: File, id?: number): Promise<Panel.PanelCategory>
  saveStories(id: number, stories: Panel.PhotoDraft[]): Promise<Panel.PanelCategory>
  deleteCategory(id: number): Promise<void>

  articles(): Promise<Panel.PanelArticle[]>
  article(id: number): Promise<Panel.PanelArticle>
  saveArticle(fields: Panel.ArticleFields, cover?: File, id?: number): Promise<Panel.PanelArticle>
  deleteArticle(id: number): Promise<void>

  messages(query: Panel.ListQuery & { is_answered?: boolean }): Promise<Page<Panel.Message>>
  markAnswered(id: number, isAnswered: boolean): Promise<Panel.Message>
  deleteMessage(id: number): Promise<void>
  reviews(query: Panel.ListQuery): Promise<Page<Panel.PanelReview>>
  deleteReview(id: number): Promise<void>
  customers(query: Panel.ListQuery): Promise<Page<Panel.Customer>>
}
