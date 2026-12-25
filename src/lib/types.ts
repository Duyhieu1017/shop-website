export type Level = '1' | '2' | '3'

export interface Size { item: string; size: string; price: number; left: number }

export interface Product {
  id: string
  title: string
  group_id: string
  group_title: string
  image: string
  has_sizes: boolean
  sizes: Size[]
  price_min: number
  price_max: number
  created: string
  levels: Level[]
  gender: '' | 'boy' | 'girl'
  badge: '' | 'new' | 'made'
  style: string
  sets: ('boy' | 'girl')[]
}

export interface ProductDetail extends Product {
  description: string
  images: string[]
  guide: {
    columns: { key: string; label: string }[]
    rows: { size: string; cells: Record<string, string> }[]
    how: string
    note: string
    image: string | null
  }
}

/** Ảnh trang trí, cửa hàng tự thay ở WIS › Cửa hàng học liệu › Website. Chưa có thì hiện nền xám. */
export type PhotoSlot = 'hero_1' | 'hero_2' | 'hero_3' | 'set_boy' | 'set_girl' | 'about'
export type Photos = Partial<Record<PhotoSlot, string | null>>

interface Slide { over: string; title: string; text: string; a_label: string; a_link: string; b_label: string; b_link: string }
interface Block { title: string; text: string }
/** Chữ và thông tin cửa hàng tự sửa ở WIS › Cửa hàng học liệu › Website. */
export interface Content {
  contact: { phone: string; hours: string; address: string; map: string; year: string }
  slide_1: Slide
  slide_2: Slide
  slide_3: Slide
  buy: Block
  pay: Block & { counter: string }
  receive: Block
  /** Theo Chính sách đổi trả ở Cài đặt */
  return: Block
  size: Block
  about: Block & Record<'has_title' | `has_${1 | 2 | 3}_${'title' | 'text'}` | 'how_title' | `how_${1 | 2 | 3 | 4}_${'title' | 'text'}` | 'end_title' | 'end_label', string>
}

/** Tài khoản nhận chuyển khoản, chỉ có khi hai người ở WIS đã khai và duyệt. */
export interface BankAccount { label: string; owner: string; number: string; bank: string; memo: string }

export interface Catalog { products: Product[]; classes: string[]; emails?: string[]; photos?: Photos; content: Content; bank?: BankAccount[] }

export interface QuoteItem { item: string; product: string; title: string; size: string; price: number; left: number; image: string }

/** Hồ sơ của phụ huynh đang đăng nhập; chỉ có các con học ở cơ sở của cửa hàng. */
export interface Child { id: string; name: string; class_title: string }
export interface Profile { name: string; phone: string; email: string; children: Child[] }

export type PayWay = 'atm' | 'qr' | 'card'
export type ReceiveWay = 'class' | 'counter'

export interface OrderView {
  key: string
  state: 'pending' | 'paid' | 'checking' | 'failed' | 'refunded'
  code: string
  amount: number
  created: string
  paid_at: string | null
  transaction: string | null
  reason: string | null
  /** Chỉ có khi mở một đơn, không có trong danh sách */
  pay_url?: string | null
  pay_way: PayWay
  receive_way: ReceiveWay
  contact_name: string
  email: string
  student_name: string
  class_title: string
  lines: { item: string; qty: number; price: number; title: string; size: string; product: string; image: string }[]
  order_status: null | 'waiting' | 'preparing' | 'done' | 'cancelled'
  received_at?: string | null
}
