import clsx from 'clsx'
import { useParams } from 'react-router'
import { Icon } from '@/components/Icon'
import { Button, Crumbs, LinkButton, Loading, Notice } from '@/components/ui'
import { money, stamp } from '@/lib/format'
import type { OrderView } from '@/lib/types'
import { useOrder } from '@/lib/useOrder'
import { useTitle } from '@/lib/useTitle'
import { PAY_LABEL, Place } from './ResultPage'

function statusOf(o: OrderView): [string, string] {
  if (o.state === 'pending') return ['Đang chờ thanh toán', 'bg-peach']
  if (o.state === 'checking') return ['Đang kiểm tra thanh toán', 'bg-peach']
  if (o.state === 'failed') return ['Chưa thanh toán', 'bg-rose']
  if (o.state === 'refunded') return ['Đã hoàn tiền', 'bg-sky']
  if (o.order_status === 'cancelled') return ['Đã huỷ', 'bg-rose']
  return o.order_status === 'done' ? ['Đã nhận hàng', 'bg-mint'] : ['Đang chuẩn bị', 'bg-sky']
}

export default function OrderPage() {
  const { key = '' } = useParams()
  const { order: o, error, reload } = useOrder(key)
  useTitle(o ? `Đơn ${o.code}` : 'Đơn hàng')
  if (!o) return error ? <Notice title="Chưa mở được đơn hàng" text={error}><Button onClick={reload}>Tải lại</Button><LinkButton look="outline" to="/lien-he">Liên hệ cửa hàng</LinkButton></Notice> : <Loading />
  const [label, tone] = statusOf(o)
  const steps = ['Đã thanh toán', 'Đang chuẩn bị', o.receive_way === 'class' ? 'Giao tới lớp' : 'Sẵn sàng tại quầy', 'Đã nhận']
  const at = o.order_status === 'done' ? 4 : 2
  return (
    <div className="wrap pb-10">
      <Crumbs items={[['Trang chủ', '/'], [`Đơn ${o.code}`]]} />
      <div className="mx-auto flex max-w-[800px] flex-col gap-8">
        <div><div className="flex flex-wrap items-center gap-4"><h1 className="text-[28px] font-extrabold text-brand lg:text-[40px]">Đơn {o.code}</h1><span className={clsx('rounded-full px-4 py-1.5 text-sm font-bold', tone)}>{label}</span></div>
          <p className="mt-2 text-[15px] text-muted">Đặt lúc {stamp(o.created)}. Cho {o.student_name}, lớp {o.class_title}.</p></div>
        {o.state === 'paid' && o.order_status !== 'cancelled' && (
          <ol className="grid grid-cols-4 gap-2">{steps.map((s, i) => (
            <li key={s} aria-current={i + 1 === at ? 'step' : undefined} className="flex flex-col items-center gap-2 text-center text-[13px] lg:text-[15px]">
              <span className="flex w-full items-center"><i className={clsx('h-0.5 flex-1', i === 0 ? 'opacity-0' : i < at ? 'bg-brand' : 'bg-line')} /><span className={clsx('grid size-7 place-items-center rounded-full', i < at ? 'bg-brand text-white' : 'border border-line text-muted')}>{i + 1 < at || at === 4 ? <Icon name="check" size={16} /> : i + 1}</span><i className={clsx('h-0.5 flex-1', i === 3 ? 'opacity-0' : i + 1 < at ? 'bg-brand' : 'bg-line')} /></span>
              <span className={i < at ? 'font-bold' : 'text-muted'}>{s}</span>
            </li>
          ))}</ol>
        )}
        <section aria-label="Các món">
          <ul>{o.lines.map((l) => <li key={l.item} className="flex items-center gap-4 border-t border-line py-4"><img src={l.image} alt="" className="h-[84px] w-[68px] photo-soft object-contain p-1.5" /><div className="min-w-0 flex-1"><p className="font-bold">{l.title}</p><p className="text-sm text-muted">{l.size ? `Size ${l.size} × ${l.qty}` : `× ${l.qty}`}</p></div><b>{money(l.qty * l.price)}</b></li>)}</ul>
          <p className="flex justify-between border-t border-line pt-4 text-[15px]"><span className="text-muted">Phương thức</span><b>{PAY_LABEL[o.pay_way]}</b></p>
          <p className="mt-2 flex items-baseline justify-between"><b>Tổng cộng</b><b className="text-2xl font-extrabold text-brand">{money(o.amount)}</b></p>
        </section>
        <Place o={o} />
        <div className="flex flex-col gap-3 sm:flex-row"><LinkButton look="block" to="/san-pham">Tiếp tục mua sắm</LinkButton><LinkButton look="block-outline" to={`/lien-he?don=${o.code}`}>Liên hệ cửa hàng</LinkButton></div>
      </div>
    </div>
  )
}
