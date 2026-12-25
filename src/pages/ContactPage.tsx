import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Icon, type IconName } from '@/components/Icon'
import { Button, Crumbs, SelectField, TextArea, TextField } from '@/components/ui'
import { api, ApiError, messageOf } from '@/lib/api'
import { phoneHref, useCatalog } from '@/lib/catalog'
import type { Content } from '@/lib/types'
import { useTitle } from '@/lib/useTitle'

const TOPICS: [string, string][] = [['product', 'Sản phẩm, size'], ['order', 'Đơn hàng'], ['return', 'Đổi trả'], ['payment', 'Thanh toán'], ['other', 'Nội dung khác']]
/** [icon, tên, giá trị, ghi chú, đường dẫn, ô của giá trị ở phần `contact`] */
type Card = [IconName, string, string, string, string, ('phone' | 'address')?]
/** Email bật cờ hiện trên website ở WIS, Cửa hàng học liệu > Cài đặt; không có thì không hiện thẻ Email. */
const cardsOf = (emails: string[], c?: Content['contact']): Card[] => [
  ...(c ? [['call', 'Điện thoại', c.phone, c.hours, phoneHref(c.phone), 'phone'] as Card] : []),
  ...emails.map((email): Card => ['message', 'Email', email, 'Trả lời trong giờ làm việc', `mailto:${email}`]),
  ...(c ? [['school', 'Quầy Dịch vụ Học sinh', c.address, c.hours, c.map, 'address'] as Card] : []),
]
const EMPTY = { name: '', phone: '', email: '', topic: '', order_code: '', message: '' }

export default function ContactPage() {
  useTitle('Liên hệ')
  const [params] = useSearchParams()
  const { emails, content } = useCatalog()
  const [d, setD] = useState({ ...EMPTY, order_code: (params.get('don') ?? '').slice(0, 40), topic: params.get('don') ? 'order' : '' })
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})
  const [state, setState] = useState<'' | 'sending' | 'sent'>('')
  const [problem, setProblem] = useState('')
  const trap = useRef<HTMLInputElement>(null)
  const put = (k: keyof typeof EMPTY, v: string) => { setD((o) => ({ ...o, [k]: v })); setErrors((o) => ({ ...o, [k]: undefined })) }
  const text = (k: 'name' | 'phone' | 'email' | 'order_code') => ({ name: k, value: d[k], error: errors[k], maxLength: k === 'order_code' ? 40 : 140, onChange: (e: { target: { value: string } }) => put(k, e.target.value) })
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setState('sending'); setProblem('')
    try {
      await api.contact({ ...d, website: trap.current?.value ?? '' })
      setState('sent'); setD(EMPTY)
    } catch (err) {
      setState('')
      if (err instanceof ApiError && err.data.errors) setErrors(Object.fromEntries(err.data.errors.map((x) => [x.field, x.message])))
      else setProblem(messageOf(err))
    }
  }
  return (
    <div className="wrap pb-10">
      <Crumbs items={[['Trang chủ', '/'], ['Liên hệ']]} />
      <h1 className="text-[28px] font-extrabold text-brand lg:text-[40px]">Liên hệ</h1>
      <div className="mt-8 grid items-start gap-12 lg:mt-12 lg:grid-cols-2 lg:gap-16">
        <ul className="flex flex-col gap-3">{cardsOf(emails, content?.contact).map(([icon, title, value, note, href, field]) => (
          <li key={title === 'Email' ? href : title} data-edit={field ? 'contact' : 'emails'}><a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})} className="flex gap-4 bg-soft p-5 hover:bg-line lg:p-7"><Icon name={icon} className="text-brand" /><span className="min-w-0"><span className="block text-sm text-muted">{title}</span><b className="block break-words text-lg text-brand"><span data-field={field}>{value}</span></b><span data-field={field && 'hours'} className="text-sm text-muted">{note}</span></span></a></li>
        ))}</ul>
        <section aria-labelledby="gui-tin"><h2 id="gui-tin" className="mb-5 text-2xl font-extrabold text-brand">Gửi tin nhắn</h2>
          {state === 'sent' ? <div role="status" className="flex flex-col items-start gap-3 bg-mint p-6"><p className="font-bold">Đã gửi tin nhắn</p><p>Cửa hàng sẽ trả lời Quý phụ huynh qua email hoặc điện thoại.</p><button type="button" className="font-bold text-brand underline" onClick={() => setState('')}>Gửi tin khác</button></div> : (
            <form noValidate onSubmit={submit} className="flex flex-col gap-5">
              <TextField label="Họ và tên" autoComplete="name" {...text('name')} />
              <div className="grid gap-5 lg:grid-cols-2"><TextField label="Số điện thoại" type="tel" autoComplete="tel" {...text('phone')} /><TextField label="Email" type="email" autoComplete="email" {...text('email')} /></div>
              <div className="grid gap-5 lg:grid-cols-2"><SelectField label="Quý phụ huynh cần hỗ trợ về" value={d.topic} error={errors.topic} placeholder="Chọn nội dung" options={TOPICS} onChange={(v) => put('topic', v)} /><TextField label="Mã đơn hàng (nếu có)" {...text('order_code')} /></div>
              <TextArea label="Nội dung" name="message" value={d.message} max={2000} error={errors.message} onChange={(v) => put('message', v)} />
              <input ref={trap} name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-px" />
              {problem && <p role="alert" className="text-sm font-semibold text-danger">{problem}</p>}
              <Button type="submit" look="block" disabled={state === 'sending'}>{state === 'sending' ? 'Đang gửi…' : 'Gửi tin nhắn'}</Button>
            </form>
          )}
        </section>
      </div>
    </div>
  )
}
