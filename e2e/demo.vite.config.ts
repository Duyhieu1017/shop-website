import { readFileSync } from 'node:fs'
import { defineConfig, mergeConfig, type Plugin } from 'vite'
import base from '../vite.config'
import { CONTENT, PRODUCTS } from './fake'

/** `npm run demo`: xem website với dữ liệu mẫu, không cần backend, không chạm OnePay. Đơn chỉ nằm trong bộ nhớ, tắt là mất. */
interface Line { item: string; qty: number; price: number }
interface Saved extends Record<string, unknown> { key: string; code: string; lines: Line[]; state: string; created: string }
const orders = new Map<string, Saved>()
const all = PRODUCTS.flatMap((p) => p.sizes.map((x) => ({ ...x, product: p.id, title: p.title, image: p.image })))
const now = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 19).replace('T', ' ')

const page = (key: string) => `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>OnePay giả</title>
<body style="font:16px/1.6 sans-serif;max-width:480px;margin:60px auto;padding:0 16px"><h1>Trang OnePay giả</h1><p>Bản xem thử, không có giao dịch nào. Chọn kết quả để quay về cửa hàng:</p>
${[['paid', 'Trả tiền thành công'], ['failed', 'Huỷ thanh toán'], ['pending', 'Ngân hàng chưa báo kết quả']].map(([s, t]) => `<p><a href="/demo-onepay?key=${key}&state=${s}">${t}</a></p>`).join('')}</body></html>`

const demo: Plugin = {
  name: 'demo',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = new URL(req.url ?? '/', 'http://x')
      const send = (type: string, body: string | Buffer) => { res.setHeader('content-type', type); res.end(body) }
      const image = /^\/e2e-img\/([a-z0-9-]+)\.webp$/.exec(url.pathname)
      if (image) return send('image/webp', readFileSync(new URL(`./images/${image[1]}.webp`, import.meta.url)))
      if (url.pathname === '/demo-onepay') {
        const o = orders.get(url.searchParams.get('key') ?? '')
        const state = url.searchParams.get('state')
        if (!o) return next()
        if (!state) return send('text/html; charset=utf-8', page(o.key))
        if (['paid', 'failed', 'pending'].includes(state)) o.state = state
        res.statusCode = 302
        res.setHeader('location', `/ket-qua?vpc_MerchTxnRef=${o.key}`)
        return res.end()
      }
      const name = /^\/api\/method\/erp\.api\.erp_sis\.shop_website\.(\w+)$/.exec(url.pathname)?.[1]
      if (!name) return next()
      let raw = ''
      req.on('data', (c) => { raw += c })
      req.on('end', () => {
        const body = raw ? JSON.parse(raw) : {}
        const ok = (data: object) => send('application/json', JSON.stringify({ message: { success: true, data } }))
        const no = (code: string, message: string, data = {}) => send('application/json', JSON.stringify({ message: { success: false, code, message, data } }))
        if (name === 'catalog') return ok({ products: PRODUCTS, groups: [], classes: ['1A1', '1A2', '2A1', '2A2', '3A1', '3A2', '4A1', '5A1', '6B1', '7B1', '8B1', '9B1', '10A1', '11A1', '12A1'], emails: ['cuahang@example.test'], content: CONTENT })
        if (name === 'product') {
          const p = PRODUCTS.find((x) => x.id === url.searchParams.get('id'))
          if (!p) return no('NOT_FOUND', 'Mặt hàng này không còn bán')
          return ok({ ...p, description: 'Mô tả mẫu. Nội dung thật lấy từ màn Bán hàng online trên WIS.', images: p.id === 'tuingu' ? [p.image, ...[2, 3, 4].map((n) => `/e2e-img/tui-ngu-${n}.webp`)] : [p.image], guide: { columns: p.has_sizes ? [{ key: 'cao', label: 'Chiều cao (cm)' }] : [], rows: p.has_sizes ? [{ size: 'S', cells: { cao: '110-120' } }, { size: 'M', cells: { cao: '120-130' } }] : [], how: '', note: p.has_sizes ? 'Số đo mẫu, chưa phải số đo thật.' : '', image: null } })
        }
        if (name === 'quote') return ok({ items: (body.items as string[]).flatMap((i) => all.filter((x) => x.item === i)) })
        if (name === 'checkout') {
          const o = orders.get(body.key) ?? { ...body, code: `WS-${String(orders.size + 1).padStart(4, '0')}`, state: 'pending', created: now() } as Saved
          orders.set(o.key, o)
          return ok({ key: o.key, state: o.state, pay_url: o.state === 'pending' ? `/demo-onepay?key=${o.key}` : null })
        }
        if (name === 'payment_return') return orders.has(body.vpc_MerchTxnRef) ? ok({ key: body.vpc_MerchTxnRef }) : no('NOT_FOUND', 'Chưa xác nhận được giao dịch')
        if (name === 'contact') {
          const errors = ['name', 'phone', 'topic', 'message'].filter((f) => !body[f]).map((field) => ({ field, message: 'Vui lòng điền ô này' }))
          return errors.length ? no('VALIDATION_ERROR', errors[0].message, { errors }) : ok({ sent: true })
        }
        const o = orders.get(body.key)
        if (!o) return no('NOT_FOUND', 'Không tìm thấy đơn hàng')
        const paid = o.state === 'paid'
        return ok({ ...o, amount: o.lines.reduce((n, l) => n + l.qty * l.price, 0), paid_at: paid ? o.created : null, transaction: paid ? 'DEMO-0001' : null, reason: o.state === 'failed' ? '99' : null, pay_url: o.state === 'pending' ? `/demo-onepay?key=${o.key}` : null, order_status: paid ? 'preparing' : null, lines: o.lines.map((l) => ({ ...all.find((x) => x.item === l.item), ...l })) })
      })
    })
  },
}

export default defineConfig((env) => mergeConfig(typeof base === 'function' ? (base as (e: typeof env) => object)(env) : base, { plugins: [demo], server: { port: 5192, strictPort: true } }))
