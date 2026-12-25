import clsx from 'clsx'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'
import logo from '@/assets/logo.png'
import { account, useAccount } from '@/lib/account'
import { useCart } from '@/lib/cart'
import { CATEGORIES, newestFirst, phoneHref, useCatalog } from '@/lib/catalog'
import { phoneText, plain } from '@/lib/format'
import { useLinger } from '@/lib/motion'
import type { Product } from '@/lib/types'
import { Icon } from './Icon'
import { LoginSheet } from './LoginSheet'
import { MoreLink, Sheet } from './ui'

const NAV = [['Trang chủ', '/'], ['Giới thiệu', '/gioi-thieu'], ['Sản phẩm', '/san-pham'], ['Thông tin', '/thong-tin'], ['Liên hệ', '/lien-he']] as const
const COLUMNS = [['shirt', 'Áo đồng phục'], ['pants', 'Quần, phụ kiện'], ['other', 'Đồ dùng khác']] as const

function Count({ n, className }: { n: number; className?: string }) {
  return n ? <span key={n} aria-hidden className={clsx('pop rounded-full bg-brand px-[7px] py-0.5 text-xs font-bold text-white tabular-nums', className)}>{n}</span> : null
}

function Bold({ text, q }: { text: string; q: string }) {
  const at = q ? plain(text).indexOf(plain(q)) : -1
  if (at < 0 || plain(text).length !== text.length) return text
  return <>{text.slice(0, at)}<b className="text-brand">{text.slice(at, at + q.length)}</b>{text.slice(at + q.length)}</>
}

const Mini = ({ p }: { p: Product }) => (
  <Link to={`/san-pham/${p.id}`} className="group flex w-36 shrink-0 flex-col gap-2">
    <span className="block h-48 bg-soft p-3"><img src={p.image} alt="" loading="lazy" className="size-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105" /></span>
    <span className="text-sm font-semibold">{p.title}</span>
  </Link>
)

export function SearchPanel({ autoFocus }: { autoFocus?: boolean }) {
  const { products } = useCatalog()
  const [q, setQ] = useState('')
  const go = useNavigate()
  const key = plain(q.trim())
  const found = key ? (products ?? []).filter((p) => plain(p.title).includes(key)) : []
  const cats = key ? CATEGORIES.filter((c) => plain(c.label).includes(key)) : []
  const shown = key ? found : [...(products ?? [])].sort(newestFirst)
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-extrabold text-brand">Tìm sản phẩm</h2>
        <MoreLink to="/san-pham">Xem tất cả sản phẩm</MoreLink>
      </div>
      <form role="search" onSubmit={(e) => { e.preventDefault(); if (key) go(`/san-pham?tim=${encodeURIComponent(q.trim())}`) }} className="flex h-12 items-center gap-3 rounded-[30px] bg-field px-5">
        <Icon name="search" />
        <input autoFocus={autoFocus} type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={60} aria-label="Tìm sản phẩm" placeholder="Áo polo, vở, túi ngủ…" className="h-full min-w-0 flex-1 bg-transparent text-base outline-none lg:text-xl" />
      </form>
      <div className="flex flex-col gap-8 lg:flex-row">
        {key && (
          <div className="flex w-full flex-col gap-5 lg:w-[242px]" aria-live="polite">
            {cats.length > 0 && <Suggest title="Danh mục">{cats.map((c) => <Link key={c.id} to={`/san-pham?loai=${c.id}`} className="hover:text-brand"><Bold text={c.label} q={q.trim()} /></Link>)}</Suggest>}
            {found.length > 0 ? <Suggest title="Sản phẩm">{found.slice(0, 6).map((p) => <Link key={p.id} to={`/san-pham/${p.id}`} className="hover:text-brand"><Bold text={p.title} q={q.trim()} /></Link>)}</Suggest>
              : <p className="text-muted">Không có sản phẩm nào khớp “{q.trim()}”.</p>}
          </div>
        )}
        {shown.length > 0 && (
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <h3 className="text-sm text-muted">{key ? 'Sản phẩm liên quan' : 'Hàng mới'}</h3>
            <div className="no-bar flex gap-4 overflow-x-auto">{shown.slice(0, 5).map((p) => <Mini key={p.id} p={p} />)}</div>
          </div>
        )}
      </div>
    </div>
  )
}
const Suggest = ({ title, children }: { title: string; children: ReactNode }) => <div className="flex flex-col gap-3 text-base"><h3 className="text-sm text-muted">{title}</h3>{children}</div>

function MegaMenu({ onSearch }: { onSearch: () => void }) {
  const { products } = useCatalog()
  return (
    <div className="flex gap-10">
      <div className="flex shrink-0 flex-col justify-between gap-8">
        <div className="flex gap-10">
          {COLUMNS.map(([id, title]) => (
            <div key={id} className="flex w-40 flex-col gap-3 text-base">
              <h2 className="text-sm text-muted">{title}</h2>
              {CATEGORIES.filter((c) => c.column === id).map((c) => <Link key={c.id} to={`/san-pham?loai=${c.id}`} className="font-semibold hover:text-brand">{c.label}</Link>)}
              {id === 'shirt' && <Link to="/san-pham?loai=dong-phuc" className="font-semibold hover:text-brand">Tất cả đồng phục</Link>}
            </div>
          ))}
        </div>
        <button type="button" onClick={onSearch} className="flex items-center gap-2 self-start text-base font-bold text-brand hover:underline"><Icon name="search" size={20} />Tìm sản phẩm</button>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-4 border-l border-line pl-10">
        <h2 className="text-sm text-muted">Hàng mới</h2>
        <div className="no-bar flex gap-4 overflow-x-auto">{[...(products ?? [])].sort(newestFirst).slice(0, 5).map((p) => <Mini key={p.id} p={p} />)}</div>
      </div>
    </div>
  )
}

/** Nút Đăng nhập; đăng nhập rồi thì thành tên phụ huynh, bấm mở bảng nhỏ. */
function Me() {
  const { token, name, profile } = useAccount()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  const [at, setAt] = useState(pathname)
  if (at !== pathname) { setAt(pathname); setOpen(false) }
  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const out = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false)
    window.addEventListener('keydown', esc)
    window.addEventListener('pointerdown', out)
    return () => { window.removeEventListener('keydown', esc); window.removeEventListener('pointerdown', out) }
  }, [open])
  const look = 'hidden items-center gap-2 text-base font-semibold lg:flex'
  if (!token) return <button type="button" onClick={account.ask} className={look}><Icon name="user" />Đăng nhập</button>
  const row = 'px-5 py-3 text-left text-[15px] font-semibold hover:bg-soft'
  return (
    <div ref={box} className="relative hidden lg:block">
      <button type="button" aria-expanded={open} title={name} onClick={() => setOpen(!open)} className={look}><Icon name="user" /><span className="max-w-[150px] truncate">{name || 'Tài khoản'}</span><Icon name="chevron-down" size={18} className={clsx('transition-transform', !open && 'rotate-180')} /></button>
      {open && (
        <div className="drop-in absolute right-0 top-full mt-4 flex w-[280px] flex-col border border-line bg-white py-2 text-ink shadow-[0_8px_24px_rgb(0_40_85/0.12)]">
          <div className="px-5 py-3"><p className="font-bold break-words">{name}</p>{profile && <p className="text-sm text-muted">{phoneText(profile.phone)}</p>}</div>
          <Link to="/don-hang-cua-toi" onClick={() => setOpen(false)} className={clsx(row, 'text-brand')}>Đơn hàng của tôi</Link>
          <button type="button" onClick={() => { setOpen(false); account.leave() }} className={row}>Đăng xuất</button>
        </div>
      )}
    </div>
  )
}

export function Header() {
  const { token, name } = useAccount()
  const contact = useCatalog().content?.contact
  const { count } = useCart()
  const [panel, setPanel] = useState<'' | 'menu' | 'search'>('')
  const [sheet, setSheet] = useState<'' | 'menu' | 'search'>('')
  const box = useRef<HTMLElement>(null)
  const { pathname, search } = useLocation()
  const [at, setAt] = useState(pathname + search)
  if (at !== pathname + search) { setAt(pathname + search); setPanel(''); setSheet('') }
  useEffect(() => {
    if (!panel) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setPanel('')
    const out = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setPanel('')
    window.addEventListener('keydown', esc)
    window.addEventListener('pointerdown', out)
    return () => { window.removeEventListener('keydown', esc); window.removeEventListener('pointerdown', out) }
  }, [panel])
  const shown = useLinger(panel || null, 300)
  const cartLabel = `Giỏ hàng, ${count} món`
  return (
    <header ref={box} className="sticky top-0 z-30 h-14 lg:h-20" onMouseLeave={() => panel === 'menu' && setPanel('')}>
      {/* Thanh menu và khung xổ xuống nằm chung một lớp nền: tách hai lớp thì lớp con không làm mờ được phần phía sau. */}
      <div className="absolute inset-x-0 top-0 bg-white/[.87] backdrop-blur-[12.5px]">
      <div className="wrap flex h-14 items-center justify-between lg:h-20">
        <div className="flex items-center gap-[45px]">
          <Link to="/" aria-label="Cửa hàng Wellspring, trang chủ" className="flex h-14 items-center lg:h-[70px]"><img src={logo} alt="Wellspring" width={112} height={51} className="w-[88px] lg:w-28" /></Link>
          <nav aria-label="Menu chính" className="hidden gap-[45px] text-base font-semibold lg:flex">
            {NAV.map(([label, to]) => (
              <NavLink key={to} to={to} end={to === '/'} onMouseEnter={() => setPanel(to === '/san-pham' ? 'menu' : '')} onFocus={() => to === '/san-pham' && setPanel('menu')}
                className={({ isActive }) => clsx('hover:text-brand', isActive || (to === '/san-pham' && panel === 'menu') ? 'text-brand' : 'text-muted')}>{label}</NavLink>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-5 text-brand">
          <button type="button" aria-label="Tìm sản phẩm" className="hidden lg:grid" onClick={() => setPanel(panel === 'search' ? '' : 'search')}><Icon name="search" /></button>
          <button type="button" aria-label="Tìm sản phẩm" className="grid lg:hidden" onClick={() => setSheet('search')}><Icon name="search" /></button>
          <Me />
          <Link to="/gio-hang" aria-label={cartLabel} className="relative flex items-center gap-2 text-base font-semibold">
            <Icon name="cart" size={26} /><span className="hidden lg:inline">Giỏ hàng</span><Count n={count} className="absolute -right-2.5 -top-2 lg:static" />
          </Link>
          <button type="button" aria-label="Mở menu" className="grid lg:hidden" onClick={() => setSheet('menu')}><Icon name="menu" /></button>
        </div>
      </div>
      <div inert={!panel} className="hidden transition-[grid-template-rows] duration-300 lg:grid" style={{ gridTemplateRows: panel ? '1fr' : '0fr' }}>
        <div className="min-h-0 overflow-clip">
          {shown && <div key={shown} className="fade-in border-b-2 border-line py-[30px]"><div className="wrap">{shown === 'menu' ? <MegaMenu onSearch={() => setPanel('search')} /> : <SearchPanel autoFocus />}</div></div>}
        </div>
      </div>
      </div>
      <Sheet open={sheet !== ''} onClose={() => setSheet('')} label={sheet === 'menu' ? 'Menu' : 'Tìm sản phẩm'} className="inset-0 size-full">
        <div className="flex min-h-full flex-col">
          <div className="flex h-14 items-center justify-between border-b border-line px-4"><img src={logo} alt="Wellspring" className="w-[88px]" /><button type="button" aria-label="Đóng" onClick={() => setSheet('')} className="text-brand"><Icon name="close" /></button></div>
          {sheet === 'search' ? <div className="px-4 py-6"><SearchPanel autoFocus /></div> : (
            <>
              <nav aria-label="Menu" className="flex flex-1 flex-col px-4 pt-2 text-xl font-bold">
                {NAV.map(([label, to], i) => (
                  <NavLink key={to} to={to} end={to === '/'} onClick={() => setSheet('')} style={{ '--i': i + 1 } as CSSProperties} className={({ isActive }) => clsx('rise flex items-center justify-between border-b border-line py-[18px]', isActive && 'text-brand')}>
                    {label}{to === '/san-pham' && <Icon name="chevron-right" size={20} />}
                  </NavLink>
                ))}
                <Link to="/gio-hang" onClick={() => setSheet('')} className="mt-6 flex items-center gap-3 text-base text-brand"><Icon name="cart" />Giỏ hàng<Count n={count} /></Link>
                {token ? (
                  <div className="mt-5 flex flex-col text-base">
                    <p className="flex items-center gap-3 text-brand"><Icon name="user" /><span className="min-w-0 truncate">{name || 'Tài khoản'}</span></p>
                    <Link to="/don-hang-cua-toi" onClick={() => setSheet('')} className="ml-9 mt-3 py-1.5 font-semibold">Đơn hàng của tôi</Link>
                    <button type="button" onClick={() => { setSheet(''); account.leave() }} className="ml-9 self-start py-1.5 font-semibold text-muted">Đăng xuất</button>
                  </div>
                ) : <button type="button" onClick={() => { setSheet(''); account.ask() }} className="mt-5 flex items-center gap-3 self-start text-base text-brand"><Icon name="user" />Đăng nhập</button>}
              </nav>
              {contact && <div className="border-t border-line px-4 pb-8 pt-4"><a href={phoneHref(contact.phone)} className="font-bold text-brand">{contact.phone}</a><p className="text-sm text-muted">{contact.hours}</p></div>}
            </>
          )}
        </div>
      </Sheet>
      <LoginSheet />
    </header>
  )
}
