import type { $Fetch, NitroFetchRequest } from 'nitropack'
import type { Session } from '~/types/shop'
import { ShopError } from './gateway'

export type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'

/** Talks to Django: one error type, and the CSRF token every write needs. */
export class ApiClient {
  private csrfToken = ''

  constructor(private readonly fetcher: $Fetch<unknown, NitroFetchRequest>) {}

  get<T>(path: string, query?: object) {
    return this.request<T>('GET', path, { query })
  }

  /** Django refuses writes without its token, so the first write fetches one. */
  async send<T>(path: string, body: object = {}, method: Method = 'POST') {
    if (!this.csrfToken) this.remember(await this.get<Session>('auth/session'))
    return this.request<T>(method, path, { body, headers: { 'X-CSRFToken': this.csrfToken } })
  }

  remember({ user, csrf_token }: Session) {
    this.csrfToken = csrf_token
    return user
  }

  forget() {
    this.csrfToken = ''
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
