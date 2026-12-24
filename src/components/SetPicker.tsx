import clsx from 'clsx'
import { useState } from 'react'
import { cart, MAX_LINES } from '@/lib/cart'
import { inStock, LEVELS } from '@/lib/catalog'
import { money } from '@/lib/format'
import type { Product, Size } from '@/lib/types'
import { Icon } from './Icon'
import { SizeRadios } from './SizeRadios'
import { Button, Checkbox, LinkButton } from './ui'

interface Row { p: Product; size: Size | null; on: boolean }
/** Hàng một cỡ thì chọn sẵn; hàng nhiều cỡ thì lấy cỡ trùng tên nếu còn. */
const sizeOf = (p: Product, name: string) => (p.sizes.length === 1 ? p.sizes : p.sizes.filter((s) => s.size === name)).find((s) => s.left > 0) ?? null
const rowOf = (p: Product, name: string, on = true): Row => ({ p, size: sizeOf(p, name), on: on && inStock(p) })

/** Chọn size cho cả set trong một bảng: một lần chọn áp cho mọi món, vẫn đổi riêng từng món hoặc bỏ món đã có. */
export function SetPicker({ title, items, products, onClose }: { title: string; items: Product[]; products: Product[]; onClose: () => void }) {
  const [rows, setRows] = useState(() => items.map((p) => rowOf(p, '')))
  const [all, setAll] = useState('')
  const [ask, setAsk] = useState('')
  const [added, setAdded] = useState(0)
  const patch = (i: number, next: Partial<Row>) => { setAsk(''); setRows((r) => r.map((x, k) => (k === i ? { ...x, ...next } : x))) }
  const names = [...new Set(items.filter((p) => p.sizes.length > 1).sort((a, b) => b.sizes.length - a.sizes.length).flatMap((p) => p.sizes.map((s) => s.size)))]
  const common: Size[] = names.map((size) => ({ item: size, size, price: 0, left: items.some((p) => p.sizes.length > 1 && sizeOf(p, size)) ? 1 : 0 }))
  const chosen = rows.filter((r) => r.on)
  const missing = chosen.filter((r) => !r.size)

  function add() {
    if (missing.length) return setAsk(`Hãy chọn size cho ${missing.map((r) => r.p.title).join(', ')}.`)
    if (!cart.addAll(chosen.map((r) => r.size!.item))) return setAsk(`Giỏ hàng chứa tối đa ${MAX_LINES} loại hàng.`)
    setAdded(chosen.length)
  }
  const head = <div className="flex items-center justify-between gap-4"><h2 className="text-xl font-extrabold text-brand lg:text-2xl">{title}</h2><button type="button" aria-label="Đóng" onClick={onClose}><Icon name="close" /></button></div>
  if (added) return (
    <div className="flex flex-col gap-5 p-5 lg:p-7">
      {head}
      <p role="status" className="flex items-center gap-2 text-base font-bold text-tag"><Icon name="check" size={20} className="pop" />Đã thêm {added} món vào giỏ</p>
      <ul className="flex flex-col gap-3">{chosen.map((r) => <li key={r.p.id} className="flex items-center gap-3 text-[15px]"><img src={r.p.image} alt="" className="size-12 photo-soft object-contain p-1" /><span className="min-w-0 flex-1 font-semibold">{r.p.title}</span><span className="text-muted">{r.size?.size && `Size ${r.size.size}`}</span></li>)}</ul>
      <LinkButton look="block" to="/gio-hang">Xem giỏ hàng</LinkButton>
      <button type="button" onClick={onClose} className="text-[15px] font-bold text-brand underline">Tiếp tục mua sắm</button>
    </div>
  )
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-col gap-4 border-b border-line p-5 lg:px-7 lg:pt-7">
        {head}
        {names.length > 0 && <div className="flex flex-col gap-2"><p className="text-[15px]"><b>Size cho cả set:</b> {all || 'chưa chọn'}</p><SizeRadios label="Size cho cả set" sizes={common} value={all} onPick={(s) => { setAll(s.size); setAsk(''); setRows((r) => r.map((x) => ({ ...x, size: sizeOf(x.p, s.size) }))) }} /></div>}
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto px-5 lg:px-7">
        {rows.map((r, i) => {
          const twins = r.p.style ? products.filter((x) => x.style === r.p.style && x.levels.length).sort((a, b) => a.levels[0].localeCompare(b.levels[0])) : []
          const stock = inStock(r.p)
          return (
            <li key={items[i].id} aria-label={r.p.title} className="flex gap-3 border-b border-line py-4 last:border-0">
              <img src={r.p.image} alt="" className={clsx('h-20 w-16 shrink-0 photo-soft object-contain p-1.5', !r.on && 'opacity-40')} />
              <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div><p className="text-[15px] font-bold">{r.p.title}</p><p className="text-sm text-muted">{stock ? money(r.size?.price ?? r.p.price_min) : 'Tạm hết hàng'}</p></div>
                  {stock && <div className="-mr-3"><Checkbox checked={r.on} onChange={(on) => patch(i, { on })}><span className="sr-only">Lấy {r.p.title}</span></Checkbox></div>}
                </div>
                {twins.length > 1 && <div role="radiogroup" aria-label={`Cấp học của ${r.p.title}`} className="flex flex-wrap gap-2">{twins.map((t) => (
                  <button key={t.id} type="button" role="radio" aria-checked={t.id === r.p.id} onClick={() => patch(i, rowOf(t, r.size?.size ?? all))} className={clsx('flex h-9 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold', t.id === r.p.id ? 'border-brand text-brand' : 'border-line hover:border-brand')}><i className={clsx('size-2 rounded-full', LEVELS[t.levels[0]].dot)} />{LEVELS[t.levels[0]].label}</button>
                ))}</div>}
                {r.on && r.p.sizes.length > 1 && <SizeRadios small label={`Size ${r.p.title}`} sizes={r.p.sizes} value={r.size?.item} onPick={(size) => patch(i, { size })} />}
                {r.on && !r.size && (all || ask) && <p className="text-[13px] font-semibold text-danger">{all ? `Không còn size ${all}, hãy chọn size khác.` : 'Hãy chọn size.'}</p>}
              </div>
            </li>
          )
        })}
      </ul>
      <div className="flex flex-col gap-3 border-t border-line p-5 pb-[max(20px,env(safe-area-inset-bottom))] lg:px-7">
        {ask && <p role="alert" className="text-sm font-semibold text-danger">{ask}</p>}
        <p className="flex items-baseline justify-between text-[15px]"><span className="text-muted">{chosen.length} món</span><b className="text-xl font-extrabold text-brand">{money(chosen.reduce((n, r) => n + (r.size?.price ?? r.p.price_min), 0))}</b></p>
        <Button look="block" className="w-full" disabled={!chosen.length} onClick={add}><Icon name="cart" />Thêm {chosen.length} món vào giỏ</Button>
      </div>
    </div>
  )
}
