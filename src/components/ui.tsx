import clsx from 'clsx'
import { useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type Ref } from 'react'
import { Link, type LinkProps } from 'react-router'
import { Dropdown } from './Dropdown'
import { useLinger } from '@/lib/motion'
import { Icon } from './Icon'

type Look = 'solid' | 'outline' | 'block' | 'block-outline'
const LOOKS: Record<Look, string> = {
  solid: 'rounded-full bg-brand px-8 py-4 text-white hover:opacity-90',
  outline: 'rounded-full border border-brand px-8 py-4 text-brand hover:bg-soft',
  block: 'h-14 bg-brand px-6 text-white hover:opacity-90',
  'block-outline': 'h-14 border border-brand px-6 text-brand hover:bg-soft',
}
const base = 'inline-flex items-center justify-center gap-2 text-base font-bold transition active:scale-[.97] disabled:opacity-40'

export const Button = ({ look = 'solid', className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { look?: Look }) => (
  <button type="button" {...rest} className={clsx(base, LOOKS[look], className)} />
)
export const LinkButton = ({ look = 'solid', className, ...rest }: LinkProps & { look?: Look }) => <Link {...rest} className={clsx(base, LOOKS[look], className)} />

export const MoreLink = ({ to, children, className }: { to: string; children: ReactNode; className?: string }) => (
  <Link to={to} className={clsx('group/more inline-flex items-center gap-1 text-[15px] font-bold text-brand hover:underline', className)}>
    {children}<Icon name="chevron-right" size={18} className="transition-transform group-hover/more:translate-x-1" />
  </Link>
)

/** Ô để sẵn chỗ cho ảnh thật (hero, set, giới thiệu): chưa có ảnh thì chỉ là nền xám như bản vẽ. */
export const Photo = ({ src, alt, className }: { src?: string | null; alt: string; className?: string }) =>
  src ? <img src={src} alt={alt} loading="lazy" className={clsx('object-cover', className)} />
    : <div role="img" aria-label={alt} className={clsx('grid place-items-center bg-softer text-muted/60', className)}><Icon name="image" size={40} /></div>

/** Chờ nội dung tải lần đầu; máy chủ lỗi thì cho tải lại. */
export const Waiting = ({ error, onRetry }: { error: string; onRetry: () => void }) => error
  ? <div className="wrap flex flex-col items-center gap-4 py-24 text-center"><p>{error}</p><Button onClick={onRetry}>Tải lại</Button></div>
  : <div role="status" aria-label="Đang tải" className="wrap flex animate-pulse flex-col gap-5 py-16"><div className="h-10 w-2/3 bg-soft" /><div className="h-5 w-full bg-soft" /><div className="h-5 w-4/5 bg-soft" /></div>

const FIELD = 'w-full border bg-white px-4 text-base outline-none transition-colors focus:border-brand placeholder:text-muted'
export function FieldBox({ label, error, children }: { label: string; error?: string; children: (id: string, box: string, describedBy?: string) => ReactNode }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      {children(id, clsx(FIELD, error ? 'border-danger' : 'border-line'), error ? `${id}-e` : undefined)}
      {error && <p id={`${id}-e`} className="text-[13px] text-danger">{error}</p>}
    </div>
  )
}
/** `invalid`: tô đỏ ô mà không kèm câu lỗi (câu lỗi nằm ở khung khác). */
export const TextField = ({ label, error, invalid, ...rest }: { label: string; error?: string; invalid?: boolean; ref?: Ref<HTMLInputElement>; 'data-focus'?: boolean } & InputHTMLAttributes<HTMLInputElement>) => (
  <FieldBox label={label} error={error}>{(id, box, d) => <input id={id} aria-invalid={!!error || invalid} aria-describedby={d} {...rest} className={clsx(box, 'h-12', invalid && 'border-danger!')} />}</FieldBox>
)
export function SelectField({ label, error, value, options, placeholder, onChange }: {
  label: string; error?: string; value: string; options: [value: string, label: string, note?: string][]; placeholder: string; onChange: (v: string) => void
}) {
  const on = options.find(([v]) => v === value)
  return (
    <FieldBox label={label} error={error}>
      {(id, box, d) => (
        <Dropdown id={id} value={value} options={options.map(([v, l, note]) => ({ value: v, label: l, note }))} onChange={onChange} invalid={!!error} describedBy={d} className={clsx(box, 'flex h-12 items-center justify-between gap-2', !value && 'text-muted')}>
          <span className="min-w-0 leading-tight"><span className="block truncate">{on?.[1] ?? placeholder}</span>{on?.[2] && <span className="block truncate text-[13px] text-muted">{on[2]}</span>}</span><Icon name="chevron-right" size={18} className="rotate-90 text-ink" />
        </Dropdown>
      )}
    </FieldBox>
  )
}
export const TextArea = ({ label, error, value, onChange, placeholder, max, name }: { label: string; error?: string; value: string; onChange: (v: string) => void; placeholder?: string; max: number; name: string }) => (
  <FieldBox label={label} error={error}>
    {(id, box, d) => <textarea id={id} name={name} aria-describedby={d} maxLength={max} rows={4} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={clsx(box, 'py-3')} />}
  </FieldBox>
)

export function Checkbox({ checked, onChange, children, name }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; name?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-[15px]">
      <input type="checkbox" name={name} checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span className={clsx('mt-0.5 grid size-5 shrink-0 place-items-center rounded border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-brand', checked ? 'border-brand bg-brand text-white' : 'border-muted')}>
        {checked && <Icon name="check" size={14} className="pop" />}
      </span>
      <span>{children}</span>
    </label>
  )
}

export function Stepper({ value, max, onChange, className, label }: { value: number; max: number; onChange: (v: number) => void; className?: string; label: string }) {
  const b = 'grid h-full w-10 place-items-center disabled:opacity-30'
  return (
    <div role="group" aria-label={label} className={clsx('inline-flex items-center border border-line', className)}>
      <button type="button" aria-label="Giảm số lượng" className={b} disabled={value <= 1} onClick={() => onChange(value - 1)}><Icon name="minus" size={18} /></button>
      <output className="w-9 text-center text-base font-bold tabular-nums">{value}</output>
      <button type="button" aria-label="Tăng số lượng" className={b} disabled={value >= max} onClick={() => onChange(value + 1)}><Icon name="plus" size={18} /></button>
    </div>
  )
}

/** Ngăn trượt phải / lớp phủ, dùng <dialog> gốc: tự giữ tiêu điểm và đóng bằng Esc. */
export function Sheet({ open, onClose, label, className, motion = 'right', children }: { open: boolean; onClose: () => void; label: string; className: string; motion?: 'right' | 'zoom' | 'toast'; children: ReactNode }) {
  const shown = useLinger(open ? children : null, 400)
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      d.showModal() // tự đặt con trỏ vào nút đầu tiên, tức nút Đóng
      d.querySelector<HTMLElement>('[data-focus]')?.focus({ preventScroll: true })
    }
    if (!open && d.open) d.close()
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => { document.documentElement.style.overflow = '' }
  }, [open])
  return (
    <dialog ref={ref} aria-label={label} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}
      className={clsx('sheet fixed m-0 max-h-none max-w-none bg-white p-0 backdrop:bg-brand/20', `sheet-${motion}`, className)}>
      {shown}
    </dialog>
  )
}

export const Notice = ({ title, text, children }: { title: string; text?: string; children?: ReactNode }) => (
  <div className="wrap flex flex-col items-center gap-4 py-24 text-center">
    <h1 className="text-[28px] font-extrabold text-brand">{title}</h1>
    {text && <p className="max-w-[480px] text-base text-muted">{text}</p>}
    {children && <div className="mt-2 flex flex-wrap justify-center gap-3">{children}</div>}
  </div>
)
export const Loading = () => <div role="status" className="wrap fade-late min-h-[60vh] py-32 text-center text-muted">Đang tải…</div>

export function Crumbs({ items }: { items: [string, string?][] }) {
  return (
    <nav aria-label="Đường dẫn" className="no-bar flex gap-2 overflow-x-auto whitespace-nowrap py-5 text-sm text-muted lg:py-6">
      {items.map(([label, to], i) => (
        <span key={label} className="flex gap-2">{i > 0 && <span aria-hidden>/</span>}{to ? <Link to={to} className="hover:text-brand">{label}</Link> : <span className="text-ink">{label}</span>}</span>
      ))}
    </nav>
  )
}
