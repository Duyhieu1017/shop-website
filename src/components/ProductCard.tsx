import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import clsx from 'clsx'
import { inStock } from '@/lib/catalog'
import { priceOf, sizeRange } from '@/lib/format'
import { reveal } from '@/lib/motion'
import type { Product } from '@/lib/types'

export const BADGES = { new: 'Mới', made: 'Đặt may' } as const

export function ProductCard({ p, at = 0, className }: { p: Product; at?: number; className?: string }) {
  const info = [p.levels.length ? `Cấp ${p.levels.join(', ')}` : '', sizeRange(p)].filter(Boolean).join(' · ')
  return (
    <Link ref={reveal} style={{ '--i': at % 4 } as CSSProperties} to={`/san-pham/${p.id}`} className={clsx('group flex min-w-0 flex-col gap-2.5 pb-6', className)}>
      <span className="relative block aspect-[311/388] overflow-hidden bg-white transition-colors duration-300 group-hover:bg-soft">
        <img src={p.image} alt="" loading="lazy" className="absolute inset-0 size-full object-contain p-[12%] mix-blend-multiply transition-transform duration-500 group-hover:scale-105" />
        {p.badge && <span className={clsx('absolute left-3 top-3 px-2 py-1 text-xs font-bold', p.badge === 'made' ? 'bg-made text-white' : 'bg-tag text-white')}>{BADGES[p.badge]}</span>}
      </span>
      <span className="flex flex-col gap-1">
        {info && <span className="text-[13px] text-muted">{info}</span>}
        <span className="text-base leading-[22px] font-semibold">{p.title}</span>
        <span className="text-base font-extrabold lg:text-lg">{priceOf(p)}</span>
        <span className="text-[13px] text-muted">{inStock(p) ? 'Nhận tại trường' : 'Tạm hết hàng'}</span>
      </span>
    </Link>
  )
}
export const Grid = ({ items }: { items: Product[] }) => (
  <div className="grid grid-cols-2 gap-x-3 gap-y-4 lg:grid-cols-4 lg:gap-y-6">{items.map((p, i) => <ProductCard key={p.id} p={p} at={i} />)}</div>
)
