import clsx from 'clsx'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { Icon } from '@/components/Icon'
import { SizeRadios } from '@/components/SizeRadios'
import { BADGES, Grid } from '@/components/ProductCard'
import { Button, Crumbs, LinkButton, Loading, Notice, Sheet, Stepper } from '@/components/ui'
import { api, ApiError, messageOf } from '@/lib/api'
import { cart, MAX_LINES } from '@/lib/cart'
import { categoryOf, labelOf, LEVELS, useCatalog } from '@/lib/catalog'
import { money, priceOf } from '@/lib/format'
import type { Product, ProductDetail, Size } from '@/lib/types'
import { useLiked } from '@/lib/useLiked'
import { useTitle } from '@/lib/useTitle'

export default function ProductPage() {
  const { id = '' } = useParams()
  return <Loader id={id} />
}

function Loader({ id }: { id: string }) {
  // Giữ hàng đang xem tới khi có hàng mới: đổi cấp học không bị trắng trang rồi giật chiều cao.
  const [p, setP] = useState<ProductDetail | null>(null)
  const [failed, setFailed] = useState<{ id: string; error: unknown } | null>(null)
  const error = failed?.id === id ? failed.error : null
  useEffect(() => {
    let live = true
    api.product(id).then((d) => live && setP(d)).catch((error: unknown) => live && setFailed({ id, error }))
    return () => { live = false }
  }, [id])
  if (error) {
    const gone = error instanceof ApiError && error.code === 'NOT_FOUND'
    return <Notice title={gone ? 'Mặt hàng này không còn bán' : 'Chưa tải được sản phẩm'} text={gone ? 'Hãy xem các sản phẩm khác của cửa hàng.' : messageOf(error)}><LinkButton to="/san-pham">Xem sản phẩm</LinkButton></Notice>
  }
  return p ? <div aria-busy={p.id !== id} inert={p.id !== id} className={clsx('transition-opacity duration-300', p.id !== id && 'opacity-60')}><Detail key={p.id} p={p} /></div> : <Loading />
}

function Gallery({ p }: { p: ProductDetail }) {
  const [at, setAt] = useState(0)
  const n = p.images.length
  const start = useRef(0)
  const [from, setFrom] = useState(0)
  const show = (i: number, d = Math.sign(i - at)) => { setFrom(d); setAt((i + n) % n) }
  const move = (d: number) => show(at + d, d)
  const round = 'absolute top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white text-brand transition-transform hover:scale-110 lg:grid'
  return (
    <div className="-mx-4 min-w-0 lg:mx-0">
      <div className="relative aspect-[390/380] bg-soft lg:aspect-[720/800]" onTouchStart={(e) => { start.current = e.touches[0].clientX }} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - start.current; if (n > 1 && Math.abs(d) > 40) move(d < 0 ? 1 : -1) }}>
        <img key={at} src={p.images[at]} alt={`${p.title}, ảnh ${at + 1}`} style={{ '--dx': `${from * 32}px` } as CSSProperties} className="slide-img absolute inset-0 size-full object-contain p-[8%] mix-blend-multiply" />
        {n > 1 && <>
          <button type="button" aria-label="Ảnh trước" className={clsx(round, 'left-6')} onClick={() => move(-1)}><Icon name="chevron-left" /></button>
          <button type="button" aria-label="Ảnh sau" className={clsx(round, 'right-6')} onClick={() => move(1)}><Icon name="chevron-right" /></button>
          <span className="absolute bottom-4 right-4 bg-white px-2.5 py-1 text-sm font-semibold tabular-nums">{at + 1} / {n}</span>
        </>}
      </div>
      {n > 1 && <div className="no-bar mt-3 hidden gap-3 overflow-x-auto p-0.5 lg:flex">{p.images.map((src, i) => <button key={src} type="button" aria-label={`Xem ảnh ${i + 1}`} aria-current={i === at} onClick={() => show(i)} className={clsx('h-24 w-20 shrink-0 bg-soft p-2', i === at && 'outline-2 outline-brand')}><img src={src} alt="" className="size-full object-contain mix-blend-multiply" /></button>)}</div>}
    </div>
  )
}

const Fold = ({ title, open, children }: { title: string; open?: boolean; children: ReactNode }) => (
  <details open={open} className="group border-b border-line py-4">
    <summary className="flex cursor-pointer list-none items-center justify-between text-base font-bold [&::-webkit-details-marker]:hidden">{title}<span className="grid group-open:hidden"><Icon name="plus" size={20} /></span><span className="hidden group-open:grid"><Icon name="minus" size={20} /></span></summary>
    <div className="pt-3 text-[15px] leading-6 whitespace-pre-line">{children}</div>
  </details>
)

function Detail({ p }: { p: ProductDetail }) {
  useTitle(p.title)
  const { products } = useCatalog()
  const only = p.sizes.length === 1 ? p.sizes[0] : null
  const [picked, setPicked] = useState<Size | null>(only)
  const [qty, setQty] = useState(1)
  const [ask, setAsk] = useState('')
  const [added, setAdded] = useState(false)
  const [guide, setGuide] = useState(false)
  const [liked, toggleLike] = useLiked(p.id)
  const cat = categoryOf(p)
  const stock = p.sizes.some((s) => s.left > 0)
  const twins = p.style ? (products ?? []).filter((x) => x.style === p.style && x.levels.length).sort((a, b) => a.levels[0].localeCompare(b.levels[0])) : []
  const others = (products ?? []).filter((x) => x.id !== p.id && !(p.style && x.style === p.style))
  const together = [...others.filter((x) => x.sets.some((s) => p.sets.includes(s))), ...others.filter((x) => x.group_id === p.group_id), ...others].filter((x, i, a) => a.indexOf(x) === i).slice(0, 4)
  const hasGuide = p.guide.rows.length > 0 || !!p.guide.image || !!p.guide.how
  const sold = p.sizes.filter((s) => s.left === 0 && s.size)

  function add() {
    if (!picked) return setAsk('Hãy chọn size trước.')
    if (!cart.add(picked.item, qty)) return setAsk(`Giỏ hàng chứa tối đa ${MAX_LINES} loại hàng.`)
    setAsk('')
    setAdded(true)
  }
  const buy = (
    <>
      <Stepper label="Số lượng" value={qty} max={Math.max(1, picked?.left ?? 20)} onChange={setQty} className="h-12 lg:h-14" />
      <Button look="block" className="h-12! flex-1 px-3! lg:h-14!" disabled={!stock || picked?.left === 0} onClick={add}><Icon name="cart" />{stock ? 'Thêm vào giỏ' : 'Tạm hết hàng'}</Button>
      <button type="button" aria-label="Yêu thích" aria-pressed={liked} onClick={toggleLike} className={clsx('grid size-12 shrink-0 place-items-center border lg:size-14', liked ? 'border-brand bg-brand text-white' : 'border-line')}><Icon key={String(liked)} name="heart" className={clsx(liked && 'pop')} /></button>
    </>
  )
  return (
    <>
      <div className="wrap pb-10">
        <div className="hidden lg:block"><Crumbs items={[['Trang chủ', '/'], ['Sản phẩm', '/san-pham'], ...(cat ? [[labelOf(cat), `/san-pham?loai=${cat}`] as [string, string]] : []), [p.title]]} /></div>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,720px)_minmax(0,496px)] lg:justify-between lg:gap-16">
          <Gallery p={p} />
          <div className="flex flex-col gap-5 lg:gap-7">
            <div className="flex flex-col items-start gap-2 lg:gap-3">
              {p.badge && <span className={clsx('px-2 py-1 text-xs font-bold', p.badge === 'made' ? 'bg-made text-white' : 'bg-brand text-white')}>{BADGES[p.badge]}</span>}
              <h1 className="text-2xl font-extrabold text-brand lg:text-4xl">{p.title}</h1>
              <p className="text-xl font-extrabold lg:text-[30px]">{picked ? money(picked.price) : priceOf(p)}</p>
              <p className="flex items-center gap-2 text-sm"><i className={clsx('size-2 rounded-full', stock ? 'bg-tag' : 'bg-muted')} />{stock ? 'Còn hàng' : 'Tạm hết hàng'}</p>
            </div>
            {twins.length > 1 && (
              <div className="flex flex-col gap-3">
                <p className="text-[15px]"><b>Cấp học:</b> {p.levels.map((l) => LEVELS[l].label).join(', ')}</p>
                <div className="flex gap-3">{twins.map((t) => <TwinLink key={t.id} t={t} on={t.id === p.id} />)}</div>
              </div>
            )}
            {!(only && !only.size) && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between text-[15px]"><p><b>Size:</b> {picked?.size ?? 'chưa chọn'}</p>{hasGuide && <button type="button" onClick={() => setGuide(true)} className="flex items-center gap-1.5 font-bold text-brand underline"><Icon name="pen-ruler" size={18} />Bảng size</button>}</div>
                <SizeRadios label="Chọn size" sizes={p.sizes} value={picked?.item} onPick={(x) => { setPicked(x); setAsk(''); setQty((q) => Math.min(q, x.left)) }} />
                {sold.length > 0 && <p className="text-[13px] text-muted">Size {sold.map((s) => s.size).join(', ')} đang hết. Hỏi quầy để đặt thêm.</p>}
              </div>
            )}
            {ask && <p role="alert" className="fade-in text-sm font-semibold text-danger">{ask}</p>}
            <div className="hidden gap-3 lg:flex">{buy}</div>
            <div className="flex gap-4 bg-soft p-4 lg:p-5"><Icon name="school" className="text-brand" /><div><p className="text-[15px] font-bold">Nhận tại trường</p><p className="text-sm text-muted">Giao tới lớp hoặc nhận ở quầy Dịch vụ Học sinh.</p></div></div>
            <div>
              {p.description && <Fold title="Mô tả sản phẩm" open>{p.description}</Fold>}
              <Fold title="Đổi size">Đổi trong 7 ngày làm việc nếu còn nguyên tem mác, chưa sử dụng, giặt hoặc là. <Link to="/thong-tin#doi-size" className="font-bold text-brand underline">Xem cách đổi</Link></Fold>
              <Fold title="Thanh toán">Quét mã QR, thẻ ATM nội địa hoặc thẻ quốc tế qua cổng OnePay. <Link to="/thong-tin#thanh-toan" className="font-bold text-brand underline">Xem chi tiết</Link></Fold>
            </div>
          </div>
        </div>
        {together.length > 0 && <section className="pt-12 lg:pt-20"><h2 className="mb-6 text-2xl font-extrabold text-brand lg:text-[28px]">Thường mua cùng</h2><Grid items={together} /></section>}
      </div>
      <div className="sticky bottom-0 z-20 flex gap-2 border-t border-line bg-white px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden">{buy}</div>
      <Sheet open={added} onClose={() => setAdded(false)} label="Đã thêm vào giỏ" motion="toast" className="inset-x-0 bottom-0 top-auto w-full shadow-[0_12px_32px_rgb(0_40_85/.16)] lg:inset-x-auto lg:bottom-auto lg:right-[max(24px,calc(50vw-640px))] lg:top-20 lg:w-[420px]">
        <div className="flex flex-col gap-5 p-6">
          <div className="flex items-center justify-between"><p className="flex items-center gap-2 text-base font-bold text-tag"><Icon name="check" size={20} className="pop" />Đã thêm vào giỏ</p><button type="button" aria-label="Đóng" onClick={() => setAdded(false)}><Icon name="close" /></button></div>
          <div className="flex gap-4"><img src={p.image} alt="" className="h-[140px] w-28 photo-soft object-contain p-2" /><div className="flex flex-col gap-1"><p className="font-bold">{p.title}</p><p className="text-sm text-muted">{picked?.size ? `Size ${picked.size} × ${qty}` : `Số lượng ${qty}`}</p><p className="font-extrabold">{money((picked?.price ?? 0) * qty)}</p></div></div>
          <LinkButton look="block" to="/gio-hang">Xem giỏ hàng</LinkButton>
          <button type="button" onClick={() => setAdded(false)} className="text-[15px] font-bold text-brand underline">Tiếp tục mua sắm</button>
        </div>
      </Sheet>
      <Sheet open={guide} onClose={() => setGuide(false)} label="Bảng size" motion="zoom" className="inset-0 m-auto h-fit max-h-dvh w-full overflow-y-auto lg:max-h-[80vh] lg:w-[720px]">
        <div className="p-6 lg:p-8">
          <div className="mb-5 flex items-center justify-between"><h2 className="text-2xl font-extrabold text-brand">Bảng size</h2><button type="button" aria-label="Đóng" onClick={() => setGuide(false)}><Icon name="close" /></button></div>
          {p.guide.how && <p className="mb-4 whitespace-pre-line text-[15px]">{p.guide.how}</p>}
          {p.guide.rows.length > 0 && <div className="overflow-x-auto"><table className="w-full text-left text-[15px]"><thead><tr className="border-b border-line"><th className="py-3 pr-4">Size</th>{p.guide.columns.map((c) => <th key={c.key} className="py-3 pr-4 font-semibold">{c.label}</th>)}</tr></thead><tbody>{p.guide.rows.map((r) => <tr key={r.size} className="border-b border-line"><th className="py-3 pr-4 text-brand">{r.size}</th>{p.guide.columns.map((c) => <td key={c.key} className="py-3 pr-4 tabular-nums">{r.cells[c.key] ?? ''}</td>)}</tr>)}</tbody></table></div>}
          {p.guide.image && <img src={p.guide.image} alt="Hình hướng dẫn đo size" className="mt-4 w-full" />}
          {p.guide.note && <p className="mt-4 whitespace-pre-line text-sm text-muted">{p.guide.note}</p>}
        </div>
      </Sheet>
    </>
  )
}
const TwinLink = ({ t, on }: { t: Product; on: boolean }) => (
  <Link to={`/san-pham/${t.id}`} replace preventScrollReset aria-current={on ? 'true' : undefined} className="flex flex-col items-center gap-1.5 text-[13px]">
    <span className={clsx('block h-20 w-20 bg-soft p-2', on && 'outline-2 outline-brand')}><img src={t.image} alt="" className="size-full object-contain mix-blend-multiply" /></span>
    <span className={clsx('flex items-center gap-1.5', on && 'font-bold text-brand')}><i className={clsx('size-2 rounded-full', LEVELS[t.levels[0]].dot)} />{LEVELS[t.levels[0]].label}</span>
  </Link>
)
