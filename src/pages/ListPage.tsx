import clsx from 'clsx'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { FilterSheet } from '@/components/FilterSheet'
import { Icon } from '@/components/Icon'
import { ListTools } from '@/components/ListTools'
import { Grid } from '@/components/ProductCard'
import { Rounds } from '@/components/Rounds'
import { Button, Crumbs, Loading, Notice } from '@/components/ui'
import { labelOf, loadCatalog, useCatalog } from '@/lib/catalog'
import { activeCount, applyFilters, PAGE, readFilters, writeFilters, type Filters } from '@/lib/filters'
import { useTitle } from '@/lib/useTitle'

export default function ListPage() {
  const [params, setParams] = useSearchParams()
  const { products, error } = useCatalog()
  const [open, setOpen] = useState(false)
  const f = readFilters(params)
  const title = f.tim ? `Kết quả cho “${f.tim}”` : f.set ? `Set ${f.set === 'girl' ? 'nữ' : 'nam'}` : labelOf(f.loai) || 'Tất cả sản phẩm'
  useTitle(title)
  if (!products) return error ? <Notice title="Chưa tải được sản phẩm" text={error}><Button onClick={() => loadCatalog(true)}>Tải lại</Button></Notice> : <Loading />

  const change = (next: Partial<Filters>) => setParams(writeFilters({ ...f, trang: 1, ...next }), { preventScrollReset: !next.trang })
  const found = applyFilters(products, f)
  const pages = Math.max(1, Math.ceil(found.length / PAGE))
  const page = Math.min(f.trang, pages)
  const from = (page - 1) * PAGE
  return (
    <div className="wrap pb-16">
      <Crumbs items={[['Trang chủ', '/'], ['Sản phẩm', title === 'Tất cả sản phẩm' ? undefined : '/san-pham'], ...(title === 'Tất cả sản phẩm' ? [] : [[title] as [string]])]} />
      <h1 className="text-[28px] font-extrabold text-brand lg:text-[40px]">{title}</h1>
      <p className="mt-2 text-base text-muted">Đặt online, nhận tại lớp hoặc tại quầy Dịch vụ Học sinh.</p>
      <Rounds products={products} at={f.tim || f.set ? null : f.loai} className="mt-8" />
      <div className="mt-8 border-t border-line py-5"><ListTools count={found.length} sort={f.sapXep} onSort={(sapXep) => change({ sapXep })} onFilter={() => setOpen(true)} active={activeCount(f)} /></div>
      {found.length ? <Grid items={found.slice(from, from + PAGE)} /> : (
        <div className="flex flex-col items-center gap-4 py-20 text-center"><p className="text-lg font-bold">Không có sản phẩm nào khớp</p><Button look="outline" onClick={() => setParams(f.loai ? { loai: f.loai } : {})}>Xoá lọc</Button></div>
      )}
      {pages > 1 && (
        <nav aria-label="Phân trang" className="mt-8 flex flex-col items-center gap-4">
          <div className="flex flex-wrap justify-center gap-2">
            <PageButton label="Trang trước" disabled={page === 1} onClick={() => change({ trang: page - 1 })}><Icon name="chevron-left" size={18} /></PageButton>
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => <PageButton key={n} label={`Trang ${n}`} on={n === page} onClick={() => change({ trang: n })}>{n}</PageButton>)}
            <PageButton label="Trang sau" disabled={page === pages} onClick={() => change({ trang: page + 1 })}><Icon name="chevron-right" size={18} /></PageButton>
          </div>
          <p className="text-sm text-muted">Hiển thị {from + 1}–{Math.min(from + PAGE, found.length)} trên {found.length} sản phẩm</p>
        </nav>
      )}
      <FilterSheet open={open} onClose={() => setOpen(false)} value={f} products={products} onApply={(next) => { setOpen(false); change(next) }} />
    </div>
  )
}
const PageButton = ({ label, on, ...rest }: { label: string; on?: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button type="button" aria-label={label} aria-current={on ? 'page' : undefined} {...rest} className={clsx('grid size-11 place-items-center border text-[15px] font-bold disabled:opacity-30', on ? 'border-brand bg-brand text-white' : 'border-line hover:border-brand')} />
)
