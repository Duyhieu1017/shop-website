import { plain } from './format'
import type { OrderView } from './types'

/** Nhãn và màu trạng thái của một đơn. */
export function statusOf(o: OrderView): [string, string] {
  if (o.state === 'pending') return ['Đang chờ thanh toán', 'bg-peach']
  if (o.state === 'checking') return ['Đang kiểm tra thanh toán', 'bg-peach']
  if (o.state === 'failed') return ['Chưa thanh toán', 'bg-rose']
  if (o.state === 'refunded') return ['Đã hoàn tiền', 'bg-sky']
  if (o.order_status === 'cancelled') return ['Đã huỷ', 'bg-rose']
  return o.order_status === 'done' ? ['Đã nhận hàng', 'bg-mint'] : ['Đang chuẩn bị', 'bg-peach']
}

/** «Trần Minh An, lớp 1A1»; con chưa xếp lớp thì chỉ có tên. */
export const studentOf = (o: OrderView) => (o.class_title ? `${o.student_name}, lớp ${o.class_title}` : o.student_name)

/** «Áo polo, Quần dài và 2 sản phẩm khác». */
export function itemsOf(o: OrderView) {
  const names = [...new Set(o.lines.map((l) => l.title))]
  return names.length > 2 ? `${names.slice(0, 2).join(', ')} và ${names.length - 2} sản phẩm khác` : names.join(', ')
}

/** Mọi chữ gõ vào đều có trong mã đơn, tên con, lớp hoặc tên món; không phân biệt dấu. */
export function findOrders(orders: OrderView[], q: string) {
  const words = plain(q).split(/\s+/).filter(Boolean)
  return orders.filter((o) => {
    const text = plain([o.code, o.student_name, o.class_title, ...o.lines.map((l) => l.title)].join(' '))
    return words.every((w) => text.includes(w))
  })
}
