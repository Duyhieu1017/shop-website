import clsx from 'clsx'
import { useState, type ReactNode } from 'react'
import { GENDERS, LEVELS } from '@/lib/catalog'
import { applyFilters, PRICES, type Filters } from '@/lib/filters'
import type { Level, Product } from '@/lib/types'
import { Icon } from './Icon'
import { Button, Checkbox, Sheet } from './ui'

const Part = ({ title, children }: { title: string; children: ReactNode }) => <fieldset className="border-b border-line py-6"><legend className="float-left mb-4 w-full text-base font-bold">{title}</legend><div className="clear-both">{children}</div></fieldset>
const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

/** Khoá theo `open` để mỗi lần mở lấy lại lựa chọn đang áp dụng. */
export const FilterSheet = (props: { open: boolean; onClose: () => void; value: Filters; products: Product[]; onApply: (f: Filters) => void }) => (
  <Sheet open={props.open} onClose={props.onClose} label="Bộ lọc" className="inset-y-0 left-auto right-0 h-dvh w-full lg:w-[418px]"><Body {...props} /></Sheet>
)

function Body({ onClose, value, products, onApply }: { onClose: () => void; value: Filters; products: Product[]; onApply: (f: Filters) => void }) {
  const [f, setF] = useState(value)
  const sizes = [...new Set(applyFilters(products, { ...f, size: [] }).flatMap((p) => p.sizes.map((s) => s.size)).concat(f.size).filter(Boolean))]
  const count = applyFilters(products, f).length
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line px-6 py-5"><h2 className="text-2xl font-extrabold text-brand">Bộ lọc</h2><button type="button" aria-label="Đóng bộ lọc" onClick={onClose}><Icon name="close" /></button></div>
      <div className="flex-1 overflow-y-auto px-6">
        <Part title="Cấp học">
          <div className="flex flex-col gap-4">{(Object.keys(LEVELS) as Level[]).map((l) => (
            <Checkbox key={l} checked={f.cap.includes(l)} onChange={() => setF({ ...f, cap: toggle(f.cap, l) })}><span className="flex items-center gap-2">{LEVELS[l].label}<i className={clsx('size-2 rounded-full', LEVELS[l].dot)} /></span></Checkbox>
          ))}</div>
        </Part>
        <Part title="Dành cho">
          <div className="flex gap-2">{[['', 'Tất cả'], ...Object.entries(GENDERS)].map(([id, label]) => <Choice key={id} on={f.danhCho === id} onClick={() => setF({ ...f, danhCho: id })}>{label}</Choice>)}</div>
        </Part>
        {sizes.length > 0 && <Part title="Size"><div className="flex flex-wrap gap-2">{sizes.map((s) => <Choice key={s} on={f.size.includes(s)} onClick={() => setF({ ...f, size: toggle(f.size, s) })}>{s}</Choice>)}</div></Part>}
        <Part title="Khoảng giá"><div className="flex flex-col gap-4">{PRICES.map(([id, label]) => <Checkbox key={id} checked={f.gia === id} onChange={(on) => setF({ ...f, gia: on ? id : '' })}>{label}</Checkbox>)}</div></Part>
      </div>
      <div className="flex gap-3 border-t border-line p-6">
        <Button look="outline" className="px-6!" onClick={() => setF({ ...f, cap: [], danhCho: '', size: [], gia: '' })}>Xoá lọc</Button>
        <Button className="flex-1 px-4!" onClick={() => onApply({ ...f, trang: 1 })}>Xem {count} sản phẩm</Button>
      </div>
    </div>
  )
}
const Choice = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) => (
  <button type="button" aria-pressed={on} onClick={onClick} className={clsx('h-10 min-w-14 border px-3 text-sm font-semibold', on ? 'border-brand bg-brand text-white' : 'border-line hover:border-brand')}>{children}</button>
)
