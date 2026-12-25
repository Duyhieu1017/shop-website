import { account } from './account'
import type { Catalog, OrderView, ProductDetail, Profile, QuoteItem } from './types'

const BASE = '/api/method/erp.api.erp_sis.shop_website.'

export interface FieldError { field: string; message: string }

export class ApiError extends Error {
  code: string
  data: { errors?: FieldError[]; items?: { item: string; price?: number; left?: number }[] }
  constructor(code: string, message: string, data: ApiError['data'] = {}) {
    super(message)
    this.code = code
    this.data = data
  }
}

/** Chỉ các lượt gọi này mang phiên của phụ huynh. Token nằm ở header để không lọt vào địa chỉ trang hay log. */
const PRIVATE = ['checkout', 'profile', 'my_orders']
const OFFLINE = 'Chưa kết nối được cửa hàng. Hãy kiểm tra mạng rồi thử lại.'

async function call<T>(name: string, body?: object, query = ''): Promise<T> {
  let res: Response
  const token = PRIVATE.includes(name) ? account.token() : ''
  try {
    res = await fetch(BASE + name + query, body
      ? { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json', ...(token && { 'X-Shop-Token': token }) }, body: JSON.stringify(body) }
      : { credentials: 'omit' })
  } catch {
    throw new ApiError('OFFLINE', OFFLINE)
  }
  if (res.status === 429) throw new ApiError('TOO_MANY', 'Thao tác hơi nhanh, Quý phụ huynh vui lòng thử lại sau ít phút.')
  const raw = await res.json().catch(() => null)
  const out = raw?.message && typeof raw.message === 'object' ? raw.message : raw
  if (!out || typeof out.success !== 'boolean') throw new ApiError('OFFLINE', OFFLINE)
  if (out.code === 'LOGIN_EXPIRED' && token === account.token()) account.leave()
  if (!out.success) throw new ApiError(out.code || 'ERROR', out.message || OFFLINE, out.data || {})
  return out.data as T
}

export const api = {
  catalog: () => call<Catalog>('catalog'),
  product: (id: string) => call<ProductDetail>('product', undefined, `?id=${encodeURIComponent(id)}`),
  /** `key`: lượt đang chờ trả của chính khách này, hàng lượt đó giữ vẫn tính là mua được. */
  quote: (items: string[], key: string) => call<{ items: QuoteItem[] }>('quote', { items, key }),
  checkout: (form: object) => call<{ key: string; state: string; pay_url: string | null }>('checkout', form),
  order: (key: string) => call<OrderView>('order', { key }),
  loginCode: (phone: string) => call<{ phone: string; wait: number }>('login_code', { phone }),
  login: (phone: string, code: string) => call<{ token: string; profile: Profile }>('login', { phone, code }),
  profile: () => call<Profile>('profile', {}),
  myOrders: () => call<{ items: OrderView[] }>('my_orders', {}),
  paymentReturn: (params: Record<string, string>) => call<{ key: string }>('payment_return', params),
  contact: (form: object) => call<{ sent: boolean }>('contact', form),
}

export const messageOf = (e: unknown) => (e instanceof ApiError ? e.message : OFFLINE)
