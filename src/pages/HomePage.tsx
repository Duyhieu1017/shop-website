import clsx from 'clsx'
import { useEffect, useState, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router'
import { FilterSheet } from '@/components/FilterSheet'
import { Icon, type IconName } from '@/components/Icon'
import { ListTools } from '@/components/ListTools'
import { Grid } from '@/components/ProductCard'
import { Rounds } from '@/components/Rounds'
import { SetPicker } from '@/components/SetPicker'
import { Button, LinkButton, MoreLink, Photo, Sheet } from '@/components/ui'
import { CATEGORIES, inCategory, inStock, loadCatalog, UNIFORM, useCatalog } from '@/lib/catalog'
import { applyFilters, readFilters, writeFilters, type Filters } from '@/lib/filters'
import { money } from '@/lib/format'
import { calm, reveal } from '@/lib/motion'
import { useShown } from '@/lib/preview'
import type { Content, PhotoSlot, Product } from '@/lib/types'
import { useTitle } from '@/lib/useTitle'

const SLIDE_MS = 6000, SLIDES = 3

function Hero() {
  const [at, setAt] = useState(0)
  const [over, setHold] = useState(false)
  const shown = useShown()
  const hold = over || !!shown // đang sửa trong WIS thì đứng yên ở khung đang sửa
  const want = Number(/^slide_([1-3])$/.exec(shown?.zone ?? '')?.[1] ?? 0) - 1
  if (want >= 0 && want !== at) setAt(want)
  useEffect(() => {
    if (hold || calm()) return
    const t = setInterval(() => setAt((i) => (i + 1) % SLIDES), SLIDE_MS)
    return () => clearInterval(t)
  }, [hold, at])
  const { photos, content } = useCatalog()
  const photo = photos[`hero_${at + 1}` as PhotoSlot]
  // Ảnh sau chỉ tải khi ảnh đầu đã xong, để trang mở nhanh như cũ mà lúc đổi khung không bị trống.
  const [warm, setWarm] = useState(false)
  const slides = content ? [content.slide_1, content.slide_2, content.slide_3] : []
  const s = slides[at]
  return (
    <section data-edit={`slide_${at + 1}`} aria-roledescription="carousel" aria-label="Giới thiệu nhanh" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)} className="relative lg:h-[min(932px,calc(100vh-80px))] lg:min-h-[560px] lg:bg-softer">
      <div className="relative h-[420px] overflow-hidden lg:absolute lg:inset-0 lg:h-full">
        {!photo && <Photo alt="Ảnh học sinh mặc đồng phục" className="size-full lg:justify-items-end lg:pr-[25%]" />}
        {Array.from({ length: SLIDES }, (_, i) => {
          const src = photos[`hero_${i + 1}` as PhotoSlot], on = i === at
          return src && (on || warm) ? <img key={i} src={src} alt={on ? 'Ảnh học sinh mặc đồng phục' : ''} aria-hidden={!on} onLoad={() => setWarm(true)} className={clsx('absolute inset-0 size-full object-cover transition-[opacity,scale] ease-out [transition-duration:900ms,7000ms]', on ? 'scale-105 opacity-100' : 'scale-100 opacity-0')} /> : null
        })}
        {photo && <div aria-hidden className="absolute inset-0 hidden bg-linear-to-r from-white/90 from-25% to-transparent to-65% lg:block" />}
      </div>
      <div className="wrap relative flex flex-col gap-4 pt-6 lg:h-full lg:justify-center lg:gap-6 lg:pt-0">
        {s ? (
          <div key={at} className="flex flex-col gap-3 *:rise lg:gap-6">
            <p className="text-sm font-semibold text-brand lg:text-lg"><span data-field="over">{s.over}</span></p>
            <h1 style={{ '--i': 1 } as CSSProperties} className="max-w-[600px] text-[34px] leading-[1.12] font-extrabold tracking-[-0.015em] text-brand lg:text-[64px] lg:leading-[72px]"><span data-field="title">{s.title}</span></h1>
            <p style={{ '--i': 2 } as CSSProperties} className="max-w-[520px] text-base text-ink lg:text-xl lg:leading-[30px]"><span data-field="text">{s.text}</span></p>
            <div style={{ '--i': 3 } as CSSProperties} className="mt-2 flex flex-col gap-3 sm:flex-row"><LinkButton to={s.a_link}><span data-field="a_label">{s.a_label}</span></LinkButton><LinkButton look="outline" to={s.b_link}><span data-field="b_label">{s.b_label}</span></LinkButton></div>
          </div>
        ) : <div aria-hidden className="h-[230px] lg:h-[340px]" />}
        <div className="flex gap-2 pt-2 lg:absolute lg:bottom-16 lg:pt-0">
          {slides.map((x, i) => <button key={i} type="button" data-edit={`slide_${i + 1}`} aria-label={`Trang ${i + 1}: ${x.title}`} aria-current={i === at} onClick={() => setAt(i)} className={clsx('relative h-2 rounded-full transition-all duration-300 before:absolute before:-inset-2', i === at ? 'w-8 bg-brand/30' : 'w-2 bg-brand/30')}>{i === at && <span key={String(hold)} className={clsx('absolute inset-0 rounded-full bg-brand', !hold && 'fill-x')} style={{ animationDuration: `${SLIDE_MS}ms` }} />}</button>)}
        </div>
      </div>
    </section>
  )
}

function Tile({ to, title, note, products, big, className }: { to: string; title: string; note: string; products: Product[]; big?: boolean; className?: string }) {
  const [a, b, c] = products
  if (!a) return null
  const img = 'min-h-0 object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105'
  return (
    <Link ref={reveal} to={to} className={clsx('group relative flex overflow-hidden bg-soft', big ? 'h-[260px] flex-col p-5 lg:h-[560px] lg:p-10' : 'h-[200px] flex-col p-5 lg:h-[274px] lg:p-7', className)}>
      <span className={clsx('font-extrabold text-brand', big ? 'text-xl lg:text-4xl' : 'text-lg lg:text-2xl')}>{title}</span>
      <span className="mt-1 text-[13px] text-muted lg:text-[15px]">{note}</span>
      {big ? (
        <span className="relative mt-2 flex min-h-0 flex-1 items-end justify-center">
          {b && <img src={b.image} alt="" className={clsx(img, 'h-[78%] w-1/3')} />}<img src={a.image} alt="" className={clsx(img, 'z-10 h-full w-[42%]')} />{c && <img src={c.image} alt="" className={clsx(img, 'h-[78%] w-1/3')} />}
        </span>
      ) : <img src={a.image} alt="" className={clsx(img, 'absolute bottom-4 right-4 h-[56%] w-1/2 lg:h-[64%]')} />}
      <span className="mt-auto flex items-center gap-1 pt-3 text-[15px] font-bold text-brand">{big ? 'Xem sản phẩm' : 'Xem'}<Icon name="chevron-right" size={18} className="transition-transform group-hover:translate-x-1" /></span>
    </Link>
  )
}

/** Áo cùng kiểu khác cấp học (polo cấp 1, 2, 3) chỉ tính một món trong set; đổi cấp ở bảng chọn size. */
const oneOfStyle = (items: Product[]) => items.filter((p, i) => !p.style || items.findIndex((x) => x.style === p.style) === i)

/** Độ rộng ba trạng thái. Hai thẻ luôn cộng lại bằng 2 × REST, nếu không thì vừa rê chuột vào tỉ lệ đã nhảy gần tới đích. */
const REST = 632, WIDE = 820, NARROW = 2 * REST - WIDE

function Sets({ products }: { products: Product[] }) {
  const { photos } = useCatalog()
  const [on, setOn] = useState('')
  const [pick, setPick] = useState('')
  const sets = ([['boy', 'Set nam', photos.set_boy], ['girl', 'Set nữ', photos.set_girl]] as const)
    .map(([id, title, photo]) => ({ id, title, photo, items: oneOfStyle(products.filter((p) => p.sets.includes(id))) })).filter((s) => s.items.length > 1)
  if (!sets.length) return null
  const picking = sets.find((s) => s.id === pick)
  return (
    <section ref={reveal} className="wrap pt-20 lg:pt-[140px]">
      <Head title="Mua cả set, đủ bộ cho cả tuần" note="Chọn size một lần cho cả set, vẫn đổi riêng từng món được." />
      <div className="@container mt-6 flex flex-col gap-4 lg:mt-8 lg:flex-row" onMouseLeave={() => setOn('')}>
        {sets.map((s) => (
          <article key={s.id} data-edit="sets" data-field={`set_${s.id}`} onMouseEnter={() => setOn(s.id)} onFocus={() => setOn(s.id)}
            className="relative flex min-w-0 basis-0 flex-col bg-soft transition-[flex-grow] duration-600 ease-glide lg:h-[619px]" style={{ flexGrow: on && sets.length > 1 ? (on === s.id ? WIDE : NARROW) : REST }}>
            <div className="relative h-[300px] shrink-0 overflow-hidden lg:h-[520px]">
              {/* Ảnh giữ nguyên bề rộng lúc mở, thẻ chỉ mở khung cắt: không phải co ảnh lại ở từng khung hình. */}
              <div className={clsx('h-full lg:absolute lg:inset-y-0 lg:left-1/2 lg:-translate-x-1/2', sets.length > 1 ? 'lg:w-[calc((100cqw-16px)*0.6488)]' : 'lg:w-full')}>
                <Photo src={s.photo} alt={s.title} className={clsx('size-full transition-transform duration-900 ease-glide will-change-transform', on === s.id && 'scale-[1.03]')} />
              </div>
              <div className={clsx('hidden w-[340px] bg-white p-5 transition-[opacity,translate] ease-glide lg:absolute lg:right-6 lg:top-6 lg:block lg:max-h-[472px] lg:overflow-y-auto', on === s.id ? 'opacity-100 delay-200 duration-400' : 'pointer-events-none translate-x-4 opacity-0 duration-200')}><SetItems items={s.items} title={s.title} /></div>
            </div>
            <div className="p-5 lg:hidden"><SetItems items={s.items} title={s.title} /></div>
            <div className="mt-auto flex h-[99px] items-center justify-between gap-3 px-5 lg:px-7">
              <p><span className="block text-[15px] text-muted">{s.title}, {s.items.length} món</span><span className="text-xl font-extrabold lg:text-2xl">{money(s.items.reduce((n, p) => n + p.price_min, 0))}</span></p>
              <Button aria-label={`Chọn size ${s.title.toLowerCase()}`} onClick={() => setPick(s.id)} className="shrink-0 px-6! py-3!">Chọn size<Icon name="chevron-right" size={18} /></Button>
            </div>
          </article>
        ))}
      </div>
      <Sheet open={!!picking} onClose={() => setPick('')} label={picking ? `Chọn size ${picking.title.toLowerCase()}` : ''} className="inset-0 size-full lg:left-auto lg:w-[520px]">
        {picking && <SetPicker title={picking.title} items={picking.items} products={products} onClose={() => setPick('')} />}
      </Sheet>
    </section>
  )
}
const SetItems = ({ items, title }: { items: Product[]; title: string }) => (
  <>
    <h3 className="mb-3 text-sm text-muted">Trong {title.toLowerCase()}, {items.length} món</h3>
    <ul className="flex flex-col gap-3">{items.map((p) => (
      <li key={p.id}><Link to={`/san-pham/${p.id}`} className="flex items-center gap-3 hover:text-brand"><img src={p.image} alt="" loading="lazy" className="size-12 photo-soft object-contain p-1" /><span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold">{p.title}</span><span className="text-[13px] text-muted">{money(p.price_min)}</span></span><Icon name="chevron-right" size={18} /></Link></li>
    ))}</ul>
  </>
)

const Head = ({ title, note, to, more }: { title: string; note: string; to?: string; more?: string }) => (
  <div ref={reveal} className="flex items-end justify-between gap-6"><div><h2 className="text-2xl font-extrabold text-brand lg:text-[32px]">{title}</h2><p className="mt-1 text-[15px] text-muted">{note}</p></div>{to && <MoreLink to={to} className="hidden shrink-0 lg:inline-flex">{more}</MoreLink>}</div>
)

function Uniform({ products, year }: { products: Product[]; year?: string }) {
  const go = useNavigate()
  const [f, setF] = useState<Filters>(() => readFilters(new URLSearchParams('loai=dong-phuc')))
  const [open, setOpen] = useState(false)
  const chips = CATEGORIES.filter((c) => UNIFORM.includes(c.id) && products.some((p) => inCategory(p, c.id)))
  const found = applyFilters(products, f)
  return (
    <section className="wrap pt-16 lg:pt-24">
      <div data-edit="contact" data-field="year"><Head title={year ? `Đồng phục năm học ${year}` : 'Đồng phục'} note="Màu viền theo cấp học." to="/san-pham?loai=dong-phuc" more="Xem tất cả" /></div>
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-8">
        <div className="no-bar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-1 lg:px-0">
          {[{ id: 'dong-phuc', label: 'Tất cả' }, ...chips].map((c) => <button key={c.id} type="button" aria-pressed={f.loai === c.id} onClick={() => setF({ ...f, loai: c.id })} className={clsx('shrink-0 rounded-full px-[18px] py-2.5 text-[15px] font-semibold', f.loai === c.id ? 'bg-brand text-white' : 'bg-soft hover:bg-line')}>{c.label}</button>)}
        </div>
        <ListTools count={found.length} sort={f.sapXep} onSort={(sapXep) => setF({ ...f, sapXep })} onFilter={() => setOpen(true)} active={0} />
      </div>
      <div className="mt-6"><Grid items={found.slice(0, 8)} /></div>
      <LinkButton look="outline" to={`/san-pham?${writeFilters(f)}`} className="mt-2 w-full lg:hidden">Xem tất cả {found.length} sản phẩm</LinkButton>
      <FilterSheet open={open} onClose={() => setOpen(false)} value={f} products={products} onApply={(next) => go(`/san-pham?${writeFilters(next)}`)} />
    </section>
  )
}

const servicesOf = (c?: Content['contact']): [IconName, string, string][] => [
  ['school', 'Nhận tại trường', 'Giao tới lớp của con hoặc nhận tại quầy Dịch vụ Học sinh, miễn phí.'],
  ['scan', 'Thanh toán trực tuyến', 'Quét mã QR, thẻ ATM hoặc thẻ quốc tế qua cổng OnePay.'],
  ...(c ? [['call', `Hỗ trợ ${c.hours.replace(',', ' ·')}`, `Gọi ${c.phone}.`] as [IconName, string, string]] : []),
]

export default function HomePage() {
  useTitle()
  const { products, content, error } = useCatalog()
  const all = products ?? []
  const of = (id: string) => all.filter((p) => inCategory(p, id))
  const uniform = of('dong-phuc'), polo = of('polo'), books = [...of('vo'), ...of('sach')].sort((a, b) => Number(inStock(b)) - Number(inStock(a)))
  return (
    <>
      <Hero />
      {error && !products && <div className="wrap flex flex-col items-center gap-4 py-16 text-center"><p>{error}</p><Button onClick={() => loadCatalog(true)}>Tải lại</Button></div>}
      {all.length > 0 && <div className="wrap pt-8 lg:hidden"><Rounds products={all} at={null} /></div>}
      {all.length > 0 && (
        <section aria-label="Danh mục" className="wrap grid grid-cols-2 gap-3 pt-10 lg:grid-cols-4 lg:grid-rows-[274px_274px] lg:pt-16">
          <Tile big to="/san-pham?loai=dong-phuc" title="Đồng phục" note={`${uniform.length} sản phẩm cho cả ba cấp học`} products={[...polo, ...uniform.filter((p) => !polo.includes(p))]} className="col-span-2 lg:row-span-2" />
          <Tile to="/san-pham?loai=the-thao" title="Đồ thể thao" note="Cho giờ thể dục" products={of('the-thao')} className="lg:col-span-2" />
          <Tile to="/san-pham?loai=phu-kien" title="Phụ kiện" note="Cà vạt, tất" products={of('phu-kien')} />
          <Tile to="/san-pham?loai=tui-ngu" title="Túi ngủ bán trú" note="Cho giờ nghỉ trưa" products={of('tui-ngu')} className="max-lg:col-span-2 max-lg:only-of-type:col-span-1" />
        </section>
      )}
      {uniform.length > 0 && <Uniform products={all} year={content?.contact.year} />}
      <Sets products={all} />
      {books.length > 0 && (
        <section className="wrap pt-20">
          <Head title="Vở và sách giáo khoa" note="Vở học liệu của trường, sách theo từng chương trình." to="/san-pham?loai=vo" more="Xem vở học liệu" />
          <div className="mt-6"><Grid items={books.slice(0, 4)} /></div>
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            {[['sach-viet-nam', 'Chương trình Việt Nam', 'bg-soft'], ['sach-quoc-te', 'Chương trình Quốc tế', 'bg-sky']].map(([id, label, bg]) => (
              <Link key={id} ref={reveal} to={`/san-pham?loai=${id}`} className={clsx('group flex items-center gap-4 p-5 text-base font-extrabold text-brand lg:p-10 lg:text-2xl', bg)}><Icon name="book" /><span className="flex-1">{label}</span><Icon name="chevron-right" className="transition-transform group-hover:translate-x-1" /></Link>
            ))}
          </div>
        </section>
      )}
      <section aria-label="Dịch vụ" className="wrap pt-16 lg:pt-20">
        <ul className="grid gap-6 border-t border-line pt-8 lg:grid-cols-3 lg:gap-10 lg:pt-10">
          {servicesOf(content?.contact).map(([icon, title, text], i) => <li key={title} ref={reveal} data-edit={icon === 'call' ? 'contact' : undefined} style={{ '--i': i } as CSSProperties} className="flex gap-4"><Icon name={icon} size={32} className="text-brand" /><div><h3 data-field="hours" className="text-base font-bold">{title}</h3><p data-field="phone" className="mt-1 text-[15px] text-muted">{text}</p></div></li>)}
        </ul>
      </section>
    </>
  )
}
