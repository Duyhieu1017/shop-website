import clsx from 'clsx'
import type { Size } from '@/lib/types'

export const SizeRadios = ({ sizes, value, onPick, label, small }: { sizes: Size[]; value?: string; onPick: (s: Size) => void; label: string; small?: boolean }) => (
  <div role="radiogroup" aria-label={label} className={clsx('flex flex-wrap', small ? 'gap-1.5 lg:gap-2' : 'gap-2')}>
    {sizes.map((s) => (
      <button key={s.item} type="button" role="radio" aria-checked={value === s.item} aria-label={s.left ? `Size ${s.size}` : `Size ${s.size}, đang hết`} disabled={!s.left} onClick={() => onPick(s)}
        className={clsx('border font-semibold', small ? 'h-10 min-w-10 px-1.5 text-sm lg:min-w-11' : 'h-11 min-w-12 px-3 text-[15px] lg:h-12 lg:min-w-16', value === s.item ? 'border-brand text-brand outline-1 outline-brand' : 'border-line', s.left ? 'hover:border-brand' : 'bg-soft text-muted line-through')}>{s.size}</button>
    ))}
  </div>
)
