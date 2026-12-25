import clsx from 'clsx'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { plain } from '@/lib/format'
import { Icon } from './Icon'

/** `note`: dòng phụ dưới nhãn, tìm được như nhãn. */
export interface DropdownOption { value: string; label: string; note?: string; disabled?: boolean }
const SEARCH_FROM = 9
const POPUP = 330

/** Ô chọn dùng chung thay cho <select> gốc: mũi tên, Enter, Esc, gõ chữ để nhảy; hơn 8 lựa chọn thì có ô tìm không dấu. */
export function Dropdown({ value, options, onChange, className, children, align = 'left', id, label, describedBy, invalid }: {
  value: string; options: DropdownOption[]; onChange: (v: string) => void
  /** Kiểu và nội dung của nút mở. */
  className?: string; children: ReactNode
  align?: 'left' | 'right'; id?: string; label?: string; describedBy?: string; invalid?: boolean
}) {
  const list = useId()
  const box = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const typed = useRef({ text: '', at: 0 })
  const [open, setOpen] = useState(false)
  const [up, setUp] = useState(false)
  const [q, setQ] = useState('')
  const [at, setAt] = useState(-1)
  const searchable = options.length >= SEARCH_FROM
  const found = q.trim() ? options.filter((o) => plain(`${o.label} ${o.note ?? ''}`).includes(plain(q.trim()))) : options
  const active = open && found[at] ? `${list}-${at}` : undefined

  useEffect(() => {
    if (!open) return
    const outside = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', outside)
    // Màn cảm ứng: không tự đặt con trỏ vào ô tìm, tránh bàn phím bật lên che danh sách.
    if (window.matchMedia('(pointer: fine)').matches) search.current?.focus({ preventScroll: true })
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])
  useEffect(() => { if (active) document.getElementById(active)?.scrollIntoView({ block: 'nearest' }) }, [active])

  function show() {
    const r = trigger.current!.getBoundingClientRect()
    const below = window.innerHeight - r.bottom - (window.innerWidth < 1000 ? 110 : 0) // điện thoại có thanh thanh toán dính đáy
    setUp(below < Math.min(POPUP, options.length * 60 + 16) && r.top > below)
    setQ('')
    setAt(options.findIndex((o) => o.value === value))
    setOpen(true)
    trigger.current!.focus() // Safari không tự đặt tiêu điểm khi bấm nút
  }
  function hide() { setOpen(false); trigger.current?.focus() }
  function pick(o?: DropdownOption) {
    if (!o || o.disabled) return
    hide()
    if (o.value !== value) onChange(o.value)
  }
  const step = (from: number, by: 1 | -1) => {
    for (let i = from + by; i >= 0 && i < found.length; i += by) if (!found[i].disabled) return setAt(i)
  }
  function keys(e: KeyboardEvent) {
    const inSearch = e.target === search.current
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); show() }
      return
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); step(at, 1) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); step(at < 0 ? found.length : at, -1) }
    else if (e.key === 'Home' && !inSearch) { e.preventDefault(); step(-1, 1) }
    else if (e.key === 'End' && !inSearch) { e.preventDefault(); step(found.length, -1) }
    else if (e.key === 'Enter' || (e.key === ' ' && !inSearch)) { e.preventDefault(); pick(found[at]) }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); hide() }
    else if (!inSearch && e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const now = Date.now()
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : '') + plain(e.key), at: now }
      const i = found.findIndex((o) => !o.disabled && plain(o.label).startsWith(typed.current.text))
      if (i >= 0) setAt(i)
    }
  }
  return (
    <div ref={box} className="relative" onKeyDown={keys} onBlur={(e) => { if (e.relatedTarget && !box.current?.contains(e.relatedTarget)) setOpen(false) }}>
      <button ref={trigger} id={id} type="button" role="combobox" aria-label={label} aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? list : undefined} aria-activedescendant={active}
        aria-invalid={invalid} aria-describedby={describedBy} data-value={value} onClick={() => (open ? hide() : show())} className={clsx('text-left', className, open && 'border-brand')}>{children}</button>
      {open && (
        <div className={clsx('drop-in absolute z-30 w-max min-w-full max-w-[calc(100vw-32px)] border border-line bg-white shadow-[0_12px_32px_rgb(0_40_85/.16)]', align === 'right' ? 'right-0' : 'left-0', up ? 'bottom-full mb-1 [--dy:6px]' : 'top-full mt-1')}>
          {searchable && (
            <div className="flex items-center gap-2 border-b border-line px-3">
              <Icon name="search" size={18} className="text-muted" />
              <input ref={search} type="text" value={q} onChange={(e) => { setQ(e.target.value); setAt(0) }} aria-label="Tìm trong danh sách" aria-controls={list} aria-activedescendant={active} placeholder="Tìm" autoComplete="off" className="h-11 w-0 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted" />
            </div>
          )}
          <ul id={list} role="listbox" aria-label={label ?? 'Lựa chọn'} className="max-h-[264px] overflow-y-auto overscroll-contain py-1">
            {found.map((o, i) => (
              <li key={o.value} id={`${list}-${i}`} role="option" aria-selected={o.value === value} aria-disabled={o.disabled} onMouseDown={(e) => e.preventDefault()} onMouseMove={() => !o.disabled && i !== at && setAt(i)} onClick={() => pick(o)}
                className={clsx('flex min-h-11 items-center justify-between gap-4 whitespace-normal px-4 py-2 text-[15px]', o.disabled ? 'text-muted line-through' : 'cursor-pointer', i === at && !o.disabled && 'bg-soft', o.value === value ? 'font-bold text-brand' : 'font-normal')}>
                {o.note ? <span className="min-w-0"><span className="block break-words">{o.label}</span><span className="block text-[13px] font-normal text-muted">{o.note}</span></span> : o.label}{o.value === value && <Icon name="check" size={18} />}
              </li>
            ))}
          </ul>
          {!found.length && <p role="status" className="px-4 pb-4 pt-2 text-[15px] text-muted">Không tìm thấy</p>}
        </div>
      )}
    </div>
  )
}
