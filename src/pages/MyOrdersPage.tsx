import clsx from 'clsx'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Icon } from '@/components/Icon'
import { Button, LinkButton, Loading, Notice } from '@/components/ui'
import { account, useAccount } from '@/lib/account'
import { api, messageOf } from '@/lib/api'
import { money, stamp } from '@/lib/format'
import { findOrders, itemsOf, statusOf, studentOf } from '@/lib/orders'
import type { OrderView } from '@/lib/types'
import { useTitle } from '@/lib/useTitle'

const TITLE = 'text-[28px] font-extrabold text-brand lg:text-[40px]'

export default function MyOrdersPage() {
  useTitle('Đơn hàng của tôi')
  const { token } = useAccount()
  if (!token) return <Notice title="Đơn hàng của tôi" text="Quý phụ huynh đăng nhập để xem các đơn đã đặt."><Button onClick={account.ask}>Đăng nhập</Button></Notice>
  return <List key={token} />
}

function List() {
  const [orders, setOrders] = useState<OrderView[] | null>(null)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const load = useCallback(() => { api.myOrders().then((d) => { setOrders(d.items); setError('') }).catch((e) => setError(messageOf(e))) }, [])
  useEffect(load, [load])
  if (!orders) return error ? <Notice title="Chưa tải được đơn hàng" text={error}><Button onClick={load}>Tải lại</Button></Notice> : <Loading />
  const found = findOrders(orders, q)
  return (
    <div className="wrap py-8 lg:py-14">
      <div className="mx-auto flex max-w-[800px] flex-col gap-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <h1 className={TITLE}>Đơn hàng của tôi</h1>
          {orders.length > 0 && (
            <div role="search" className="flex h-12 items-center gap-3 border border-line px-4 transition-colors focus-within:border-brand lg:w-[360px]">
              <Icon name="search" size={20} className="text-muted" />
              <input type="text" enterKeyHint="search" aria-label="Tìm đơn hàng" placeholder="Tìm mã đơn, sản phẩm, tên con" maxLength={60} value={q} onChange={(e) => setQ(e.target.value)} className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted lg:text-[15px]" />
              {q && <button type="button" aria-label="Xoá chữ tìm" onClick={() => setQ('')} className="flex text-muted hover:text-brand"><Icon name="close" size={18} /></button>}
            </div>
          )}
        </div>
        {!orders.length && <div className="flex flex-col items-center gap-5 bg-soft px-6 py-14 text-center"><p>Quý phụ huynh chưa đặt đơn nào khi đăng nhập.</p><LinkButton look="block" to="/san-pham">Xem sản phẩm</LinkButton></div>}
        {orders.length > 0 && !found.length && (
          <div role="status" className="flex flex-col items-center gap-2 bg-soft px-6 py-14 text-center">
            <p className="font-bold break-words">Không có đơn nào khớp với “{q.trim()}”</p>
            <p className="text-[15px] text-muted">Quý phụ huynh thử tìm bằng mã đơn hoặc tên con.</p>
            <button type="button" onClick={() => setQ('')} className="mt-2 text-[15px] font-bold text-brand underline">Xoá tìm kiếm</button>
          </div>
        )}
        {found.length > 0 && <ul aria-label="Các đơn đã đặt" className="flex flex-col gap-4 lg:gap-6">{found.map((o) => <Card key={o.key} o={o} />)}</ul>}
      </div>
    </div>
  )
}

function Card({ o }: { o: OrderView }) {
  const [label, tone] = statusOf(o)
  return (
    <li className="relative flex flex-col gap-2 border border-line p-4 transition-colors hover:border-muted lg:p-6">
      <div className="flex items-start justify-between gap-3"><h2 className="text-base font-extrabold text-brand lg:text-lg">Đơn {o.code}</h2><span className={clsx('shrink-0 rounded-full px-3 py-1 text-[13px] font-bold', tone)}>{label}</span></div>
      <p className="text-[15px]">{itemsOf(o)}</p>
      <p className="text-sm text-muted">Đặt lúc {stamp(o.created)}. Cho {studentOf(o)}.</p>
      <div className="mt-1 flex items-center justify-between gap-3"><b className="text-base">{money(o.amount)}</b>
        <Link to={`/don-hang/${o.key}`} aria-label={`Xem đơn ${o.code}`} className="text-sm font-bold text-brand underline after:absolute after:inset-0">Xem đơn</Link></div>
    </li>
  )
}
