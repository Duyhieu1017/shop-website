import { readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'

const row = (id: string, title: string, image: string, price: number, sizes: string[], more: object = {}) => ({
  id, title, group_id: 'g1', group_title: 'Đồng phục', image: `/e2e-img/${image}.webp`, has_sizes: sizes.length > 0,
  sizes: (sizes.length ? sizes : ['']).map((size) => ({ item: `${id}-${size || 'x'}`, size, price, left: size === '3XL' ? 0 : 20 })),
  price_min: price, price_max: price, created: '2026-12-01 08:00:00', levels: [], gender: '', badge: '', style: '', sets: [], ...more,
})
const S = ['S', 'M', 'L', 'XL', '2XL', '3XL']
export const PRODUCTS = [
  row('polo1', 'Áo polo ngắn tay cấp 1', 'polo-1', 269000, S, { levels: ['1'], style: 'polo', badge: 'new', sets: ['boy', 'girl'] }),
  row('polo2', 'Áo polo ngắn tay cấp 2', 'polo-2', 269000, S, { levels: ['2'], style: 'polo' }),
  row('polo3', 'Áo polo ngắn tay cấp 3', 'polo-3', 269000, S, { levels: ['3'], style: 'polo' }),
  row('somi', 'Áo sơ mi dài tay', 'so-mi', 339000, S, { sets: ['boy', 'girl'] }),
  row('vestnam', 'Áo vest nam', 'vest-nam', 920000, S, { gender: 'boy', badge: 'made', sets: ['boy'] }),
  row('vestnu', 'Áo vest nữ', 'vest-nu', 920000, S, { gender: 'girl', badge: 'made', sets: ['girl'] }),
  row('quan', 'Quần dài nam', 'quan', 390000, S, { gender: 'boy', sets: ['boy'] }),
  row('vay', 'Chân váy', 'vay', 299000, S, { gender: 'girl', sets: ['girl'] }),
  row('thethao', 'Bộ thể thao hè', 'the-thao', 399000, S),
  row('cavat', 'Cà vạt', 'ca-vat', 89000, [], { sets: ['boy'] }),
  row('tat', 'Tất dài', 'tat', 45000, [], { sets: ['boy', 'girl'] }),
  row('tuingu', 'Túi ngủ học sinh', 'tui-ngu', 650000, [], { group_id: 'g2', group_title: 'Túi ngủ' }),
  row('vo1', 'Vở tập viết lớp 1, tập 1', 'vo-1', 37000, [], { group_id: 'g3', group_title: 'Học phẩm, học liệu' }),
  row('vo2', 'Vở tập viết lớp 1, tập 2', 'vo-2', 37000, [], { group_id: 'g3', group_title: 'Học phẩm, học liệu' }),
  row('vove', 'Vở vẽ màu nước', 'vo-ve', 148000, [], { group_id: 'g3', group_title: 'Học phẩm, học liệu' }),
]

/** Chữ mặc định của máy chủ (`website_content.public`). */
export const CONTENT = JSON.parse(readFileSync(new URL('./content.json', import.meta.url), 'utf8')) as Record<string, Record<string, string>>

export const PROFILE = { name: 'Nguyễn Thị Lan', phone: '0912345678', email: 'lan@example.test', children: [{ id: 'HS1', name: 'Trần Minh An', class_title: '1A1' }, { id: 'HS2', name: 'Trần Bảo Ngọc', class_title: '6A2' }] }
/** Số có hồ sơ và mã đúng của máy chủ giả */
export const PHONE = '0912345678'
export const CODE = '482913'
const past = (key: string, code: string, created: string, order_status: string, student_name: string, class_title: string, titles: string[]) => ({
  key, state: 'paid', code, amount: 860000, created, paid_at: created, transaction: '1', reason: null, pay_way: 'atm', receive_way: 'class', contact_name: PROFILE.name, email: PROFILE.email,
  student_name, class_title, order_status, lines: titles.map((title, i) => ({ item: `${key}${i}`, qty: 1, price: 100000, title, size: 'M', product: 'polo1', image: '/e2e-img/polo-1.webp' })),
})
export const ORDERS = [
  past('0b8f2c1e-1111-4a11-8a11-000000000001', 'WS-261225-0042', '2026-12-25 15:42:00', 'preparing', 'Trần Minh An', '1A1', ['Áo polo ngắn tay cấp 1', 'Quần dài', 'Túi ngủ', 'Tất dài']),
  past('0b8f2c1e-1111-4a11-8a11-000000000002', 'WS-260918-0017', '2026-09-18 09:10:00', 'done', 'Trần Bảo Ngọc', '6A2', ['Áo polo dài tay cấp 2', 'Áo khoác']),
  past('0b8f2c1e-1111-4a11-8a11-000000000003', 'WS-260905-0008', '2026-09-05 20:15:00', 'cancelled', 'Trần Minh An', '1A1', ['Túi ngủ']),
]

export interface Fake { profile: typeof PROFILE; orders: typeof ORDERS; token: string; tries: number; wait: number; checkouts: Record<string, unknown>[]; state: string; /** Lượt cũ hoá ra đã trả khi khách đặt lại */ lateOld: boolean; nextError: null | { code: string; message: string; data?: object }; stock: Record<string, number>; calls: string[]; emails: string[]; photos: Record<string, string>; content: typeof CONTENT; bank: Record<string, string>[]; quotes: Record<string, unknown>[] }

/** Máy chủ giả giữ trạng thái trong một ca test. Trả lời đúng khuôn của `erp.api.erp_sis.shop_website`. */
export async function fake(page: Page): Promise<Fake> {
  const s: Fake = { profile: structuredClone(PROFILE), orders: ORDERS, token: 'the-1', tries: 5, wait: 60, checkouts: [], state: 'paid', lateOld: false, nextError: null, stock: {}, calls: [], emails: ['cuahang@example.test'], photos: {}, content: structuredClone(CONTENT), bank: [], quotes: [] }
  const all = PRODUCTS.flatMap((p) => p.sizes.map((x) => ({ ...x, product: p.id, title: p.title, image: p.image })))
  const left = (i: { item: string; left: number }) => s.stock[i.item] ?? i.left
  await page.route('**/e2e-img/*', (r) => r.fulfill({ contentType: 'image/webp', body: readFileSync(`e2e/images/${r.request().url().split('/').pop()}`) }))
  await page.route('https://mtf.onepay.vn/**', (r) => r.fulfill({ contentType: 'text/html; charset=utf-8', body: '<h1>OnePay giả</h1>' }))
  await page.route('**/api/method/erp.api.erp_sis.shop_website.*', async (route) => {
    const url = new URL(route.request().url())
    const name = url.pathname.split('.').pop()!
    const body = (route.request().postDataJSON() ?? {}) as Record<string, never>
    s.calls.push(name)
    const send = (json: object) => route.fulfill({ json: { message: json } })
    const ok = (data: object) => send({ success: true, data })
    const no = (code: string, message: string, data = {}) => send({ success: false, code, message, data })
    if (name === 'catalog') return ok({ products: PRODUCTS, groups: [], classes: ['1A1', '1A2', '2A1', '2A2', '3A1', '3A2', '4A1', '5A1', '6B1', '7B1', '8B1', '9B1', '10A1', '11A1', '12A1'], emails: s.emails, photos: s.photos, content: s.content, bank: s.bank })
    if (name === 'product') {
      const p = PRODUCTS.find((x) => x.id === url.searchParams.get('id'))
      if (!p) return no('NOT_FOUND', 'Mặt hàng này không còn bán')
      return ok({ ...p, description: 'Áo polo dệt kim, viền cổ và viền tay theo màu cấp học.', images: [p.image, '/e2e-img/polo-2.webp', '/e2e-img/polo-3.webp'], guide: { columns: [{ key: 'cao', label: 'Chiều cao (cm)' }], rows: [{ size: 'S', cells: { cao: '110-120' } }], how: 'Đo khi con đứng thẳng.', note: '', image: null } })
    }
    if (name === 'quote') s.quotes.push(body)
    if (name === 'quote') return ok({ items: (body.items as string[]).flatMap((i) => all.filter((x) => x.item === i).map((x) => ({ ...x, left: left(x) }))) })
    if (name === 'login_code') {
      if (String(body.phone).replace(/\s/g, '') !== PHONE) return no('NO_PROFILE', 'Số này chưa có trong hồ sơ của trường')
      s.tries = 5
      return ok({ phone: PHONE, wait: s.wait })
    }
    if (name === 'login') {
      if (body.code !== CODE) return --s.tries > 0 ? no('CODE_WRONG', `Mã chưa đúng. Quý phụ huynh còn ${s.tries} lần thử.`, { left: s.tries }) : no('CODE_EXPIRED', 'Mã nhập sai quá nhiều lần, Quý phụ huynh vui lòng lấy mã mới.')
      return ok({ token: s.token, profile: s.profile })
    }
    const sent = route.request().headers()['x-shop-token']
    if ((sent || name === 'profile' || name === 'my_orders') && sent !== s.token) return no('LOGIN_EXPIRED', 'Phiên đăng nhập đã hết, Quý phụ huynh vui lòng đăng nhập lại.')
    if (name === 'profile') return ok(s.profile)
    if (name === 'my_orders') return ok({ items: s.orders })
    if (name === 'checkout') {
      if (s.nextError) { const e = s.nextError; s.nextError = null; return no(e.code, e.message, e.data) }
      const paid = s.checkouts.find((x) => x.key === body.replace)
      if (s.state === 'paid' && paid && s.lateOld) return ok({ key: paid.key as string, state: 'paid', pay_url: null })
      s.checkouts.push(body)
      return ok({ key: body.key, state: 'pending', pay_url: 'https://mtf.onepay.vn/paygate/vpcpay.op?x=1' })
    }
    if (name === 'payment_return') return s.checkouts.length ? ok({ key: s.checkouts.at(-1)!.key as string }) : no('NOT_FOUND', 'Chưa xác nhận được giao dịch')
    if (name === 'contact') return body.message ? ok({ sent: true }) : no('VALIDATION_ERROR', 'Vui lòng nhập nội dung', { errors: [{ field: 'message', message: 'Vui lòng nhập nội dung' }] })
    const c = s.checkouts.find((x) => x.key === body.key) as Record<string, string> & { lines: { item: string; qty: number; price: number }[] } | undefined
    if (!c) return no('NOT_FOUND', 'Không tìm thấy đơn hàng')
    return ok({
      key: c.key, state: s.state, code: 'WS-0042', amount: c.lines.reduce((n, l) => n + l.qty * l.price, 0), created: '2026-12-24 09:12:00', paid_at: s.state === 'paid' ? '2026-12-24 09:14:00' : null,
      transaction: s.state === 'paid' ? '2612240042' : null, reason: s.state === 'failed' ? '99' : null, pay_url: s.state === 'pending' ? 'https://mtf.onepay.vn/paygate/vpcpay.op?x=1' : null,
      pay_way: c.pay_way, receive_way: c.receive_way, contact_name: c.contact_name, email: c.email, student_name: c.student_name, class_title: c.class_title,
      lines: c.lines.map((l) => ({ ...l, ...(({ title, size, product, image }) => ({ title, size, product, image }))(all.find((x) => x.item === l.item)!) })), order_status: s.state === 'paid' ? 'preparing' : null,
    })
  })
  return s
}
