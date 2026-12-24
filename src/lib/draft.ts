import type { PayWay, ReceiveWay } from './types'

/** Thông tin đặt hàng đang điền. Chỉ sống trong tab (sessionStorage) để trả hỏng thì không phải gõ lại; đóng tab là mất. */
export interface Draft {
  contact_name: string; phone: string; email: string; student_name: string; class_title: string
  receive_way: ReceiveWay; pay_way: PayWay; note: string; accept: boolean
}
export const EMPTY: Draft = { contact_name: '', phone: '', email: '', student_name: '', class_title: '', receive_way: 'class', pay_way: 'atm', note: '', accept: false }

const get = (k: string) => { try { return sessionStorage.getItem(k) } catch { return null } }
const put = (k: string, v: string) => { try { sessionStorage.setItem(k, v) } catch { /* bỏ qua */ } }

export function readDraft(): Draft {
  try { return { ...EMPTY, ...JSON.parse(get('shop.draft') || '{}'), accept: false } } catch { return EMPTY }
}
export const saveDraft = (d: Draft) => put('shop.draft', JSON.stringify(d))

/** Khoá của lần đặt đang chờ trả: OnePay trả về thiếu tham số thì vẫn mở được trang kết quả. */
export const pendingKey = { get: () => get('shop.pending'), set: (k: string) => put('shop.pending', k) }
