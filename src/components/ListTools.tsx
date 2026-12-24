import { SORTS } from '@/lib/filters'
import { Dropdown } from './Dropdown'
import { Icon } from './Icon'

export function ListTools({ count, sort, onSort, onFilter, active }: { count: number; sort: string; onSort: (v: string) => void; onFilter: () => void; active: number }) {
  return (
    <div className="flex items-center gap-6 whitespace-nowrap text-sm font-semibold">
      <span className="mr-auto font-normal text-muted" aria-live="polite">{count} sản phẩm</span>
      <Dropdown label="Sắp xếp" align="right" value={sort} options={SORTS.map(([id, label]) => ({ value: id, label }))} onChange={onSort} className="flex items-center gap-2 font-semibold">
        <Icon name="swap" size={20} />{SORTS.find(([id]) => id && id === sort)?.[1] ?? 'Sắp xếp'}
      </Dropdown>
      <button type="button" onClick={onFilter} className="flex items-center gap-2"><Icon name="filter" size={20} />Bộ lọc{active > 0 && ` (${active})`}</button>
    </div>
  )
}
