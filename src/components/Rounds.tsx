import clsx from 'clsx'
import { Link } from 'react-router'
import { CATEGORIES, inCategory } from '@/lib/catalog'
import type { Product } from '@/lib/types'
import { Icon } from './Icon'

/** Hàng danh mục hình tròn. `at`: loại đang xem, null khi không ở loại nào. Loại chưa có hàng thì ẩn. */
export function Rounds({ products, at, className }: { products: Product[]; at: string | null; className?: string }) {
  const rounds = [{ id: '', label: 'Tất cả' }, ...CATEGORIES].map((c) => ({ ...c, image: products.find((p) => inCategory(p, c.id))?.image })).filter((c) => c.image)
  return (
    <nav aria-label="Danh mục" className={clsx('no-bar -mx-4 flex gap-[17.8px] overflow-x-auto px-4 pb-2 lg:mx-0 lg:px-1', className)}>
      {rounds.map((c) => (
        <Link key={c.id} to={c.id ? `/san-pham?loai=${c.id}` : '/san-pham'} preventScrollReset={at !== null} aria-current={at === c.id ? 'page' : undefined} className="group flex w-[72px] shrink-0 flex-col items-center gap-2 pt-1 text-center text-[13px] font-semibold lg:w-28 lg:text-sm">
          <span className={clsx('grid size-[72px] place-items-center overflow-hidden rounded-full bg-softer p-3 ring-brand transition-shadow lg:size-28 lg:p-5', at === c.id ? 'ring-2' : 'group-hover:ring-1')}>
            {c.id ? <img src={c.image} alt="" className="size-full min-h-0 object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-110" /> : <Icon name="layout" size={32} className="text-brand" />}
          </span>{c.label}
        </Link>
      ))}
    </nav>
  )
}
