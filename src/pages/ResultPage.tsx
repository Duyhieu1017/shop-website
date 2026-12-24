import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router'
import clsx from 'clsx'
import { Icon, type IconName } from '@/components/Icon'
import { Button, LinkButton, Loading, Notice } from '@/components/ui'
import { useCatalog } from '@/lib/catalog'
import { api, messageOf } from '@/lib/api'
import { cart, useCart } from '@/lib/cart'
import { pendingKey } from '@/lib/draft'
import { money, stamp } from '@/lib/format'
import type { OrderView } from '@/lib/types'
import { useOrder } from '@/lib/useOrder'
import { useTitle } from '@/lib/useTitle'
import { Steps } from './CheckoutPage'

export const PAY_LABEL = { atm: 'Thẻ ATM nội địa', qr: 'Quét mã QR', card: 'Thẻ quốc tế' } as const

/** Mã trả lời của OnePay (tài liệu HD01-KT-TS, phần III.1) → câu người mua hiểu được. Mã khác thì chỉ nêu mã. */
const REASONS: Record<string, string> = {
  '1': 'Ngân hàng từ chối giao dịch.', '2': 'Ngân hàng từ chối giao dịch.', '3': 'Ngân hàng không phản hồi, hãy thử lại sau ít phút.', '4': 'Thẻ hết hạn hoặc sai ngày hết hạn.', '5': 'Thẻ không đủ số dư hoặc hạn mức.',
  '6': 'Ngân hàng không phản hồi, hãy thử lại sau ít phút.', '7': 'Ngân hàng gặp lỗi khi xử lý giao dịch.', '8': 'Thẻ không hỗ trợ thanh toán trực tuyến.', '9': 'Tên chủ thẻ không đúng.', '10': 'Thẻ đã hết hạn hoặc bị khoá.',
  '11': 'Thẻ chưa đăng ký thanh toán trực tuyến.', '12': 'Ngày phát hành hoặc hết hạn không đúng.', '13': 'Vượt hạn mức thanh toán.', '14': 'Số thẻ không đúng.', '21': 'Tài khoản không đủ tiền.',
  '22': 'Thông tin tài khoản không đúng.', '23': 'Thẻ bị khoá hoặc chưa kích hoạt.', '24': 'Thông tin thẻ không đúng.', '25': 'Mã OTP không đúng.', '26': 'Mã OTP đã hết hạn.', '98': 'Quý phụ huynh đã huỷ xác thực giao dịch.', '99': 'Quý phụ huynh đã huỷ thanh toán.',
  B: 'Ngân hàng xác thực không thành công.', D: 'Ngân hàng xác thực không thành công.', F: 'Ngân hàng xác thực không thành công.', U: 'Mã CVV không đúng.', Z: 'Giao dịch bị từ chối.',
  '253': 'Hết thời gian nhập thông tin thẻ.', expired: 'Đã quá 15 phút chờ thanh toán.', cancelled: 'Lượt thanh toán đã được huỷ.',
}

/** OnePay đưa khách về `/ket-qua?vpc_…`: gửi cho máy chủ kiểm chữ ký rồi đổi sang địa chỉ có khoá đơn, bỏ hết tham số khỏi thanh địa chỉ. */
export function ReturnPage() {
  const go = useNavigate()
  const [problem, setProblem] = useState('')
  useEffect(() => {
    let live = true
    const params = Object.fromEntries([...new URLSearchParams(window.location.search)].filter(([k]) => k.startsWith('vpc_') || k.startsWith('user_')))
    const mine = pendingKey.get()
    const open = (key: string) => live && go(`/ket-qua/${key}`, { replace: true })
    if (!params.vpc_MerchTxnRef) {
      if (mine) open(mine)
      else go('/', { replace: true })
      return () => { live = false }
    }
    api.paymentReturn(params).then((r) => open(r.key)).catch((e) => { if (mine) open(mine); else if (live) setProblem(messageOf(e)) })
    return () => { live = false }
  }, [go])
  const phone = useCatalog().content?.contact.phone
  return problem ? <Notice title="Chưa mở được kết quả thanh toán" text={`${problem} Nếu tài khoản đã trừ tiền, Quý phụ huynh không cần trả lại. ${phone ? `Vui lòng gọi ${phone}.` : 'Vui lòng liên hệ cửa hàng.'}`}><LinkButton to="/lien-he">Liên hệ cửa hàng</LinkButton></Notice> : <Loading />
}

const Mark = ({ icon, tone }: { icon: IconName; tone: string }) => <span className={clsx('grid size-20 place-items-center rounded-full pop', tone)}><Icon name={icon} size={36} /></span>
const Rows = ({ rows }: { rows: [string, ReactNode][] }) => <dl className="w-full border-t border-line text-left text-[15px]">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-6 border-b border-line py-3.5"><dt className="text-muted">{k}</dt><dd className="text-right font-bold break-words">{v}</dd></div>)}</dl>

export default function ResultPage() {
  const { key = '' } = useParams()
  useTitle('Kết quả thanh toán')
  const { order, error, reload } = useOrder(key)
  useBought(order)
  if (!order) return error ? <Notice title="Chưa mở được đơn hàng" text={error}><Button onClick={reload}>Tải lại</Button></Notice> : <Loading />
  return <div className="wrap pb-10"><Steps at={3} /><div className="mx-auto flex max-w-[800px] flex-col items-center gap-5 py-6 text-center lg:py-10"><Body o={order} /></div></div>
}

/** Trả xong thì bỏ đúng các món đã mua khỏi giỏ, một lần. */
function useBought(o: OrderView | null) {
  useEffect(() => {
    if (!o || (o.state !== 'paid' && o.state !== 'checking') || pendingKey.get() !== o.key) return
    cart.remove(...o.lines.map((l) => l.item))
    pendingKey.set('')
  }, [o])
}

function Body({ o }: { o: OrderView }) {
  const go = useNavigate()
  const { lines } = useCart()
  if (o.state === 'paid') return (
    <>
      <Mark icon="check" tone="bg-mint text-tag" />
      <h1 className="text-[28px] font-extrabold text-brand lg:text-[40px]">Thanh toán thành công</h1>
      <p className="max-w-[560px] text-base">Cảm ơn {o.contact_name}. Biên nhận được gửi tới <b className="break-all">{o.email}</b>.</p>
      <Rows rows={[['Mã đơn hàng', o.code], ...(o.transaction ? [['Mã giao dịch OnePay', o.transaction] as [string, string]] : []), ['Phương thức', PAY_LABEL[o.pay_way]], ['Thời gian', stamp(o.paid_at)], ['Đã thanh toán', money(o.amount)]]} />
      <Place o={o} />
      <Actions><LinkButton look="block" to={`/don-hang/${o.key}`}>Xem đơn hàng</LinkButton><LinkButton look="block-outline" to="/san-pham">Tiếp tục mua sắm</LinkButton></Actions>
    </>
  )
  if (o.state === 'refunded') return <><Mark icon="check" tone="bg-sky text-brand" /><h1 className="text-[28px] font-extrabold text-brand">Đơn đã được hoàn tiền</h1><p>Cửa hàng đã trả lại {money(o.amount)} cho đơn {o.code}.</p><Actions><LinkButton look="block" to="/san-pham">Xem sản phẩm</LinkButton></Actions></>
  if (o.state === 'failed') {
    const again = () => { o.lines.filter((l) => !lines.some((x) => x.item === l.item)).forEach((l) => cart.add(l.item, l.qty)); go('/thanh-toan') }
    const code = o.reason && !['expired', 'cancelled', 'failed'].includes(o.reason) ? ` (mã ${o.reason})` : ''
    return (
      <>
        <Mark icon="close" tone="bg-rose text-danger" />
        <h1 className="text-[28px] font-extrabold text-brand">Thanh toán chưa thành công</h1>
        <p className="max-w-[560px] text-base">{REASONS[o.reason ?? ''] ?? 'Giao dịch không hoàn tất.'}{code} Các món vẫn còn trong giỏ hàng.</p>
        <Rows rows={[['Mã đơn hàng', o.code], ['Phương thức', PAY_LABEL[o.pay_way]], ['Số tiền', money(o.amount)]]} />
        <Actions><Button look="block" onClick={again}>Thanh toán lại</Button><LinkButton look="block-outline" to="/lien-he">Liên hệ cửa hàng</LinkButton></Actions>
      </>
    )
  }
  return (
    <>
      <Mark icon="clock" tone="bg-peach text-brand" />
      <h1 className="text-[28px] font-extrabold text-brand">{o.state === 'checking' ? 'Cửa hàng đang kiểm tra thanh toán' : 'Đang xác nhận thanh toán'}</h1>
      <p role="status" className="max-w-[560px] text-base">{o.state === 'checking' ? `Tiền đã về nhưng đơn cần cửa hàng xem lại. Quý phụ huynh không cần thanh toán lại, cửa hàng sẽ gọi điện.` : 'Nếu Quý phụ huynh đã trả tiền thì không cần thanh toán lại. Trang này tự cập nhật khi ngân hàng báo kết quả.'}</p>
      <Rows rows={[['Mã đơn hàng', o.code], ['Phương thức', PAY_LABEL[o.pay_way]], ['Số tiền', money(o.amount)]]} />
      <Actions><LinkButton look="block" to={`/don-hang/${o.key}`}>Xem đơn hàng</LinkButton>{o.pay_url && <a href={o.pay_url} className="inline-flex h-14 items-center justify-center border border-brand px-6 font-bold text-brand hover:bg-soft">Chưa trả, mở lại cổng thanh toán</a>}</Actions>
    </>
  )
}
const Actions = ({ children }: { children: ReactNode }) => <div className="mt-3 flex w-full flex-col justify-center gap-3 sm:flex-row [&>*]:sm:min-w-[220px]">{children}</div>
export function Place({ o }: { o: OrderView }) {
  const hours = useCatalog().content?.contact.hours
  return (
  <div className="flex w-full gap-4 bg-soft p-5 text-left"><Icon name={o.receive_way === 'class' ? 'box' : 'store'} className="text-brand" /><div><p className="font-bold">{o.receive_way === 'class' ? `Giao tới lớp ${o.class_title}` : 'Nhận tại quầy Dịch vụ Học sinh'}</p><p className="text-sm text-muted">{o.receive_way === 'class' ? `Người nhận: ${o.student_name}. Miễn phí.` : `${hours ? `${hours}. ` : ''}Đọc mã đơn ${o.code} khi tới nhận.`}</p></div></div>
  )
}
