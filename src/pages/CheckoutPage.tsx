import clsx from 'clsx'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { Icon } from '@/components/Icon'
import { Button, Checkbox, LinkButton, Loading, Notice, SelectField, TextArea, TextField } from '@/components/ui'
import { account, useAccount } from '@/lib/account'
import { api, ApiError, messageOf } from '@/lib/api'
import { useCatalog } from '@/lib/catalog'
import { OTHER, pendingKey, readDraft, saveDraft, type Draft } from '@/lib/draft'
import { money, phoneText } from '@/lib/format'
import type { Child, PayWay, Profile, ReceiveWay } from '@/lib/types'
import { useQuote } from '@/lib/useQuote'
import { useTitle } from '@/lib/useTitle'

const PAY: [PayWay, string, string, string[]][] = [
  ['atm', 'Thẻ ATM nội địa, tài khoản ngân hàng', 'Thẻ của các ngân hàng Việt Nam, cần đăng ký thanh toán trực tuyến.', ['NAPAS', 'Vietcombank', 'BIDV', 'Techcombank', '+ 40']],
  ['qr', 'Quét mã QR', 'Dùng ứng dụng ngân hàng hoặc ví điện tử để quét.', ['VietQR', 'MoMo', 'ZaloPay']],
  ['card', 'Thẻ quốc tế', 'Visa, Mastercard, JCB, American Express, UnionPay.', ['VISA', 'Mastercard', 'JCB', 'AMEX', 'UnionPay']],
]
const RECEIVE: [ReceiveWay, string, string][] = [
  ['class', 'Giao tới lớp của con', 'Miễn phí. Cửa hàng chuyển hàng tới lớp theo họ tên và lớp ở mục 2.'],
  ['counter', 'Nhận tại quầy Dịch vụ Học sinh', 'Miễn phí. 8:00–17:00, thứ 2 đến thứ 6.'],
]
/** Tên ô ở máy chủ trùng tên ô trong form, trừ `note`. */
type Errors = Partial<Record<keyof Draft, string>>

/** Kiểm sơ ở trình duyệt; máy chủ kiểm lại toàn bộ. */
function check(d: Draft, child: Child | undefined, kids: Child[]): Errors {
  const e: Errors = {}
  if (!d.contact_name.trim()) e.contact_name = 'Vui lòng nhập họ tên phụ huynh'
  const phone = d.phone.replace(/[\s.\-()]/g, '')
  if (!phone) e.phone = 'Vui lòng nhập số điện thoại'
  else if (!/^\+?\d{9,15}$/.test(phone)) e.phone = 'Số điện thoại không hợp lệ'
  if (!d.email.trim()) e.email = 'Vui lòng nhập email'
  else if (!/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(d.email.trim())) e.email = 'Email không hợp lệ'
  if (kids.length) {
    if (!child) e.student_id = 'Vui lòng chọn học sinh nhận hàng'
    else if (!child.class_title && d.receive_way === 'class') e.receive_way = 'Con chưa được xếp lớp, Quý phụ huynh vui lòng chọn nhận tại quầy'
  } else {
    if (!d.student_name.trim()) e.student_name = 'Vui lòng nhập họ tên học sinh'
    if (!d.class_title.trim()) e.class_title = 'Vui lòng chọn lớp'
  }
  if (!d.accept) e.accept = 'Vui lòng đồng ý với điều khoản trước khi thanh toán'
  return e
}

/** Đăng nhập: điền vào các ô còn trống, có một con thì chọn sẵn. Đăng xuất: gỡ đúng những gì hồ sơ đã điền. */
function withProfile(d: Draft, now: Profile | null, before: Profile | null): Draft {
  const p = now ?? before
  if (!p) return d
  const own = { contact_name: p.name, phone: phoneText(p.phone), email: p.email }
  const next = { ...d }
  for (const k of ['contact_name', 'phone', 'email'] as const) {
    if (now ? !d[k].trim() : d[k] === own[k]) next[k] = now ? own[k] : ''
  }
  const known = d.student_id === OTHER || now?.children.some((c) => c.id === d.student_id)
  if (!now || !known) next.student_id = now?.children.length === 1 ? now.children[0].id : ''
  return next
}

export function Steps({ at }: { at: 2 | 3 }) {
  return (
    <ol className="flex items-center gap-3 py-5 text-sm lg:gap-4 lg:py-8 lg:text-[15px]">
      {['Giỏ hàng', 'Thông tin và thanh toán', 'Hoàn tất'].map((label, i) => (
        <li key={label} aria-current={i + 1 === at ? 'step' : undefined} className="flex items-center gap-2 lg:gap-3">
          {i > 0 && <span aria-hidden className="mr-1 h-px w-5 bg-line lg:w-12" />}
          <span className={clsx('grid size-6 place-items-center rounded-full text-xs font-bold', i + 1 <= at ? 'bg-brand text-white' : 'border border-line text-muted')}>{i + 1 < at ? <Icon name="check" size={14} /> : i + 1}</span>
          <span className={clsx(i + 1 === at ? 'font-bold' : 'text-muted max-lg:sr-only')}>{label}</span>
        </li>
      ))}
    </ol>
  )
}

const Part = ({ n, title, children }: { n: number; title: string; children: ReactNode }) => (
  <section className="flex flex-col gap-4"><div><h2 className="flex gap-3 text-lg font-extrabold text-brand lg:text-xl"><span className="font-semibold text-muted">{n}</span>{title}</h2></div>{children}</section>
)
const Option = ({ name, on, onPick, children }: { name: string; on: boolean; onPick: () => void; children: ReactNode }) => (
  <label className={clsx('flex cursor-pointer gap-4 border p-4 has-focus-visible:outline-2 has-focus-visible:outline-brand lg:p-5', on ? 'border-brand outline-1 outline-brand' : 'border-line hover:border-muted')}>
    <input type="radio" name={name} checked={on} onChange={onPick} className="sr-only" />{children}
  </label>
)

const Dot = ({ on }: { on: boolean }) => <span aria-hidden className={clsx('mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border', on ? 'border-brand' : 'border-muted')}>{on && <i className="size-2.5 rounded-full bg-brand" />}</span>

export default function CheckoutPage() {
  useTitle('Thanh toán')
  const go = useNavigate()
  const { classes } = useCatalog()
  const { quoted, ready, error, reload, count, total, blocked } = useQuote()
  const { token, profile } = useAccount()
  const [d, setD] = useState<Draft>(() => withProfile(readDraft(), profile, null))
  const [who, setWho] = useState(profile)
  const [errors, setErrors] = useState<Errors>({})
  const [problem, setProblem] = useState('')
  const [sending, setSending] = useState(false)
  const attempt = useRef({ key: '', body: '' })
  const trap = useRef<HTMLInputElement>(null)
  const form = useRef<HTMLFormElement>(null)
  if (who !== profile) { setWho(profile); setD(withProfile(d, profile, who)); setErrors({}) }
  useEffect(() => saveDraft(d), [d])
  useEffect(() => { // bấm Quay lại từ trang OnePay: trình duyệt dựng lại trang cũ còn khoá nút
    const back = (e: PageTransitionEvent) => e.persisted && setSending(false)
    window.addEventListener('pageshow', back)
    return () => window.removeEventListener('pageshow', back)
  }, [])

  if (!quoted.length) return <Notice title="Giỏ hàng đang trống" text="Chọn sản phẩm trước khi thanh toán."><LinkButton to="/san-pham">Xem sản phẩm</LinkButton></Notice>
  if (!ready) return error ? <Notice title="Chưa tải được đơn hàng" text={error}><Button onClick={reload}>Tải lại</Button></Notice> : <Loading />

  const mine = profile?.children ?? []
  const kids = d.student_id === OTHER ? [] : mine
  const child = kids.find((c) => c.id === d.student_id)
  const put = <K extends keyof Draft>(k: K, v: Draft[K]) => { setD((o) => ({ ...o, [k]: v })); setErrors((o) => ({ ...o, [k]: undefined })) }
  const text = (k: 'contact_name' | 'phone' | 'email' | 'student_name') => ({ name: k, value: d[k], error: errors[k], maxLength: 140, onChange: (e: { target: { value: string } }) => put(k, e.target.value) })
  const show = (found: Errors) => { setErrors(found); requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid]')?.focus()) }

  async function pay(retry = true): Promise<void> {
    const body = { ...d, student_id: child?.id ?? '', ...(child && { student_name: child.name, class_title: child.class_title }), website: trap.current?.value ?? '', lines: quoted.map((l) => ({ item: l.item, qty: l.qty, price: l.info!.price })) }
    const now = JSON.stringify(body)
    if (attempt.current.body !== now) attempt.current = { key: crypto.randomUUID(), body: now } // đổi nội dung thì là lần đặt khác
    const { key } = attempt.current
    // `replace`: lượt trước bỏ dở để sửa giỏ, máy chủ nhả hàng của lượt đó. Lượt đó hoá ra đã trả thì máy chủ trả về chính nó.
    const res = await api.checkout({ ...body, key, replace: pendingKey.get() ?? '' })
    pendingKey.set(res.key)
    if (res.pay_url) return window.location.assign(res.pay_url)
    if (res.state === 'failed' && retry) { attempt.current.body = ''; return pay(false) }
    go(`/ket-qua/${res.key}`)
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (sending) return
    setProblem('')
    const found = check(d, child, kids)
    if (Object.keys(found).length) return show(found)
    setSending(true)
    try {
      await pay()
    } catch (err) {
      setSending(false)
      if (err instanceof ApiError && err.code === 'VALIDATION_ERROR' && err.data.errors) return show(Object.fromEntries(err.data.errors.map((x) => [x.field, x.message])))
      if (err instanceof ApiError && ['PRICE_CHANGED', 'OUT_OF_STOCK', 'ITEM_STOPPED'].includes(err.code)) reload()
      if (err instanceof ApiError && err.code === 'KEY_USED') attempt.current.body = ''
      setProblem(messageOf(err))
    }
  }
  const items = (
    <ul className="flex flex-col gap-4">{quoted.map((l) => l.info && <li key={l.item} className="flex items-center gap-4"><img src={l.info.image} alt="" className="h-[68px] w-14 bg-white object-contain p-1" /><div className="min-w-0 flex-1"><p className="text-[15px] font-semibold">{l.info.title}</p><p className="text-[13px] text-muted">{l.info.size ? `Size ${l.info.size} × ${l.qty}` : `× ${l.qty}`}</p></div><b className="text-[15px]">{money(l.qty * l.info.price)}</b></li>)}</ul>
  )
  const submitButton = <Button type="submit" look="block" disabled={sending || blocked} className="w-full">{sending ? 'Đang mở cổng thanh toán…' : `Thanh toán ${money(total)}`}</Button>
  const alert = (problem || blocked) && <p role="alert" className="text-sm font-semibold text-danger">{problem || 'Có món không đủ hàng.'} {(blocked || problem.includes('giỏ')) && <Link to="/gio-hang" className="underline">Xem lại giỏ hàng</Link>}</p>
  const shield = <p className="flex gap-2 text-[13px] text-muted"><Icon name="shield" size={18} />Quý phụ huynh sẽ được chuyển sang cổng thanh toán OnePay để hoàn tất. Cửa hàng không lưu thông tin thẻ.</p>
  return (
    <form ref={form} noValidate onSubmit={submit}>
      <div className="wrap pb-10">
        <Steps at={2} />
        <h1 className="text-[26px] font-extrabold text-brand lg:text-[40px]">Thông tin và thanh toán</h1>
        <div className="mt-6 grid items-start gap-10 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-16">
          <details className="group bg-soft p-4 lg:hidden"><summary className="flex list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden"><span><b>Đơn hàng</b><span className="block text-[13px] text-muted">{quoted.length} sản phẩm, {count} món</span></span><span className="flex items-center gap-2 font-extrabold text-brand">{money(total)}<Icon name="chevron-right" size={18} className="rotate-90 group-open:-rotate-90" /></span></summary><div className="mt-4 border-t border-line pt-4">{items}</div></details>
          <div className="flex flex-col gap-10">
            {!token && <div className="flex items-center gap-3 bg-soft px-4 py-4 lg:px-6"><Icon name="user" size={20} className="text-brand" /><p className="flex-1 text-[15px]"><span className="max-lg:hidden">Đăng nhập để điền sẵn thông tin và chọn đúng con.</span><span className="lg:hidden">Đăng nhập để chọn đúng con</span></p><button type="button" onClick={account.ask} className="shrink-0 text-[15px] font-bold text-brand underline">Đăng nhập</button></div>}
            <Part n={1} title="Người đặt hàng">
              <TextField label="Họ và tên phụ huynh" autoComplete="name" {...text('contact_name')} />
              <div className="grid gap-4 lg:grid-cols-2"><TextField label="Số điện thoại" type="tel" inputMode="tel" autoComplete="tel" {...text('phone')} /><TextField label="Email" type="email" autoComplete="email" {...text('email')} /></div>
            </Part>
            <Part n={2} title="Học sinh nhận hàng">
              {kids.length > 0 ? (
                <SelectField label="Học sinh" value={child?.id ?? ''} error={errors.student_id} placeholder="Chọn học sinh"
                  options={kids.map((c) => [c.id, c.name, c.class_title ? `Lớp ${c.class_title}` : 'Chưa xếp lớp'])}
                  onChange={(v) => { put('student_id', v); setErrors((o) => ({ ...o, receive_way: undefined })) }} />
              ) : <div className="grid gap-4 lg:grid-cols-[1fr_200px]">
                <TextField label="Họ và tên học sinh" autoComplete="off" {...text('student_name')} />
                {classes.length ? <SelectField label="Lớp" value={d.class_title} error={errors.class_title} placeholder="Chọn lớp" options={classes.map((c) => [c, c])} onChange={(v) => put('class_title', v)} />
                  : <TextField label="Lớp" name="class_title" maxLength={40} value={d.class_title} error={errors.class_title} onChange={(e) => put('class_title', e.target.value)} />}
              </div>}
              {mine.length > 0 && <button type="button" onClick={() => put('student_id', kids.length ? OTHER : mine.length === 1 ? mine[0].id : '')} className="self-start text-sm font-bold text-brand underline">{kids.length ? 'Mua cho học sinh khác' : 'Chọn con trong hồ sơ'}</button>}
            </Part>
            <Part n={3} title="Nhận hàng">
              <div role="radiogroup" aria-label="Nhận hàng" tabIndex={-1} data-invalid={errors.receive_way ? '' : undefined} className="flex flex-col gap-3">{RECEIVE.map(([id, label, note]) => <Option key={id} name="receive_way" on={d.receive_way === id} onPick={() => put('receive_way', id)}><Icon name={id === 'class' ? 'box' : 'store'} className="text-brand" /><span><b className="text-[15px]">{label}</b><span className="block text-sm text-muted">{note}</span></span></Option>)}</div>
              {errors.receive_way && <p role="alert" className="text-[13px] text-danger">{errors.receive_way}</p>}
            </Part>
            <Part n={4} title="Phương thức thanh toán">
              <div role="radiogroup" aria-label="Phương thức thanh toán" className="flex flex-col gap-3">{PAY.map(([id, label, note, marks]) => (
                <Option key={id} name="pay_way" on={d.pay_way === id} onPick={() => put('pay_way', id)}>
                  <Dot on={d.pay_way === id} />
                  <span className="min-w-0"><b className="text-[15px]">{label}</b><span className="block text-sm text-muted">{note}</span><span className="mt-2 flex flex-wrap gap-1.5">{marks.map((m) => <span key={m} className="border border-line bg-white px-2 py-0.5 text-[11px] font-bold">{m}</span>)}</span></span>
                </Option>
              ))}</div>
            </Part>
            <Part n={5} title="Ghi chú cho cửa hàng"><TextArea label="Ghi chú (không bắt buộc)" name="note" value={d.note} max={500} placeholder="Ví dụ: nhờ quầy giữ hàng đến thứ 6" onChange={(v) => put('note', v)} error={errors.note} /></Part>
            <div>
              <div data-invalid={errors.accept ? '' : undefined} tabIndex={-1}><Checkbox name="accept" checked={d.accept} onChange={(v) => put('accept', v)}>Tôi đã đọc và đồng ý với <Link to="/thong-tin#thanh-toan" target="_blank" className="font-bold text-brand underline">Điều khoản thanh toán</Link> và <Link to="/thong-tin#doi-size" target="_blank" className="font-bold text-brand underline">Chính sách đổi trả</Link> của cửa hàng.</Checkbox></div>
              {errors.accept && <p role="alert" className="mt-2 text-[13px] text-danger">{errors.accept}</p>}
            </div>
            <input ref={trap} name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-px" />
            <div className="lg:hidden">{shield}</div>
          </div>
          <section aria-label="Đơn hàng" className="sticky top-28 hidden flex-col gap-5 bg-soft p-8 lg:flex">
            <h2 className="text-xl font-extrabold text-brand">Đơn hàng</h2>
            <div className="side-bar max-h-[320px] overflow-y-auto">{items}</div>
            <p className="flex justify-between border-t border-line pt-4 text-[15px]"><span className="text-muted">Nhận hàng</span><b>Miễn phí</b></p>
            <p className="flex items-baseline justify-between"><b>Tổng thanh toán</b><b className="text-[26px] font-extrabold text-brand">{money(total)}</b></p>
            {alert}{submitButton}{shield}
          </section>
        </div>
      </div>
      <div className="sticky bottom-0 z-20 flex flex-col gap-2 border-t border-line bg-white px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden"><p className="flex items-baseline justify-between text-sm text-muted">Tổng thanh toán<b className="text-base text-brand">{money(total)}</b></p>{alert}{submitButton}</div>
    </form>
  )
}
