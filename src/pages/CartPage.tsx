import { flushSync } from 'react-dom'
import { Link } from 'react-router'
import { Dropdown } from '@/components/Dropdown'
import { Icon } from '@/components/Icon'
import { Button, Crumbs, LinkButton, Loading, Notice, Stepper } from '@/components/ui'
import { cart, MAX_QTY } from '@/lib/cart'
import { useCatalog } from '@/lib/catalog'
import { money } from '@/lib/format'
import { calm } from '@/lib/motion'
import { useQuote } from '@/lib/useQuote'
import { useTitle } from '@/lib/useTitle'
import type { Product, QuoteItem, Size } from '@/lib/types'

const SizeSelect = ({ info, sizes, onPick }: { info: QuoteItem; sizes: Size[]; onPick: (s: Size) => void }) => (
  <Dropdown label={`Đổi size ${info.title}`} value={info.item} options={sizes.map((s) => ({ value: s.item, label: s.left ? `Size ${s.size}` : `Size ${s.size} (hết)`, disabled: !s.left }))}
    onChange={(v) => { const s = sizes.find((x) => x.item === v); if (s) onPick(s) }} className="flex h-10 items-center gap-3 border border-line bg-white px-3 text-sm font-semibold hover:border-brand">
    Size {info.size}<Icon name="chevron-right" size={16} className="rotate-90" />
  </Dropdown>
)

function SizeCell({ info, products, onPick }: { info: QuoteItem; products: Product[] | null; onPick: (s: Size) => void }) {
  const sizes = products?.find((p) => p.id === info.product)?.sizes ?? []
  return sizes.length > 1 && sizes.some((s) => s.item === info.item) ? <SizeSelect info={info} sizes={sizes} onPick={onPick} /> : <p className="text-sm text-muted">Size {info.size}</p>
}

/** Dòng thu lại rồi mới bỏ khỏi giỏ, các dòng dưới trôi lên thay vì nhảy. */
function drop(row: HTMLElement | null, item: string) {
  if (!row || calm()) return cart.remove(item)
  if (row.dataset.leaving) return
  row.dataset.leaving = '1'
  const run = row.animate([{ height: `${row.offsetHeight}px`, opacity: 1, overflow: 'clip' }, { opacity: 0, offset: 0.5 }, { height: '0px', paddingBlock: '0px', opacity: 0, overflow: 'clip' }], { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' })
  run.onfinish = () => { flushSync(() => cart.remove(item)); delete row.dataset.leaving; run.cancel() }
}

export default function CartPage() {
  useTitle('Giỏ hàng')
  const { quoted, ready, error, reload, seed, count, total, blocked } = useQuote()
  const { products } = useCatalog()
  if (!quoted.length) return <Notice title="Giỏ hàng đang trống" text="Chọn đồng phục, vở hoặc túi ngủ cho con để bắt đầu."><LinkButton to="/san-pham">Xem sản phẩm</LinkButton></Notice>
  if (!ready) return error ? <Notice title="Chưa tải được giỏ hàng" text={error}><Button onClick={reload}>Tải lại</Button></Notice> : <Loading />
  const gone = quoted.filter((l) => !l.info)
  const go = blocked ? <Button look="block" disabled className="w-full">Tiến hành thanh toán</Button> : <LinkButton look="block" to="/thanh-toan" className="w-full">Tiến hành thanh toán</LinkButton>
  return (
    <>
      <div className="wrap pb-10">
        <Crumbs items={[['Trang chủ', '/'], ['Giỏ hàng']]} />
        <h1 className="flex items-baseline gap-3 text-[28px] font-extrabold text-brand lg:text-[40px]">Giỏ hàng<span className="text-base font-normal text-muted lg:text-lg">{count} sản phẩm</span></h1>
        <div className="mt-6 grid items-start gap-10 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16">
          <div>
            <div aria-hidden className="hidden grid-cols-[1fr_120px_120px_24px] gap-6 border-b border-line pb-3 text-sm text-muted lg:grid"><span>Sản phẩm</span><span>Số lượng</span><span className="text-right">Thành tiền</span><span /></div>
            {gone.length > 0 && <p role="alert" className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-5 text-[15px]">{gone.length} món trong giỏ không còn bán.<button type="button" onClick={() => cart.remove(...gone.map((l) => l.item))} className="font-bold text-brand underline">Bỏ khỏi giỏ</button></p>}
            <ul>
              {quoted.map((l, i) => l.info && (
                <li key={i} className="grid grid-cols-[88px_1fr_24px] gap-x-4 gap-y-3 border-b border-line py-5 lg:grid-cols-[112px_1fr_120px_120px_24px] lg:items-start lg:gap-x-6 lg:py-6">
                  <Link to={`/san-pham/${l.info.product}`} tabIndex={-1} aria-hidden className="row-span-2 lg:row-span-1"><img src={l.info.image} alt="" className="h-[110px] w-[88px] photo-soft object-contain p-2 lg:h-[140px] lg:w-28" /></Link>
                  <div className="flex min-w-0 flex-col items-start gap-1">
                    <Link to={`/san-pham/${l.info.product}`} className="text-base font-bold hover:text-brand lg:text-[17px]">{l.info.title}</Link>
                    <p className="text-[15px]">{money(l.info.price)}</p>
                    {l.info.size && <SizeCell info={l.info} products={products} onPick={(s) => { seed({ ...l.info!, ...s }); cart.swap(l.item, s.item) }} />}
                    {l.info.left < l.qty && <p role="alert" className="flex flex-wrap gap-2 text-[13px] font-semibold text-danger">{l.info.left ? <>Chỉ còn {l.info.left} món.<button type="button" className="underline" onClick={() => cart.setQty(l.item, l.info!.left)}>Lấy {l.info.left} món</button></> : 'Đang hết hàng, hãy bỏ khỏi giỏ.'}</p>}
                  </div>
                  <div className="col-start-2 row-start-2 flex items-center justify-between lg:contents">
                    <Stepper label={`Số lượng ${l.info.title}`} value={l.qty} max={Math.max(1, Math.min(MAX_QTY, l.info.left))} onChange={(q) => cart.setQty(l.item, q)} className="h-11 justify-self-start" />
                    <p className="font-bold lg:pt-2.5 lg:text-right">{money(l.qty * l.info.price)}</p>
                  </div>
                  <button type="button" aria-label={`Bỏ ${l.info.title} khỏi giỏ`} onClick={(e) => drop(e.currentTarget.closest('li'), l.item)} className="col-start-3 row-start-1 self-start text-muted hover:text-ink lg:col-start-5 lg:pt-2.5"><Icon name="close" size={22} /></button>
                </li>
              ))}
            </ul>
            <Link to="/san-pham" className="mt-6 inline-flex items-center gap-1 text-[15px] font-bold text-brand"><Icon name="chevron-left" size={18} />Tiếp tục mua sắm</Link>
          </div>
          <section aria-label="Tóm tắt đơn hàng" className="flex flex-col gap-4 bg-soft p-6 text-[15px] lg:p-8">
            <h2 className="text-xl font-extrabold text-brand">Tóm tắt đơn hàng</h2>
            <p className="flex justify-between"><span className="text-muted">Tạm tính ({count} món)</span><b>{money(total)}</b></p>
            <p className="flex justify-between"><span className="text-muted">Nhận hàng</span><b>Tại trường, miễn phí</b></p>
            <p className="flex items-baseline justify-between border-t border-line pt-4"><b>Tổng cộng</b><b className="text-2xl font-extrabold text-brand">{money(total)}</b></p>
            <div className="hidden lg:block">{go}</div>
            <p className="text-[13px] text-muted">Hàng giao tới lớp của con hoặc nhận tại quầy Dịch vụ Học sinh.</p>
          </section>
        </div>
      </div>
      <div className="sticky bottom-0 z-20 border-t border-line bg-white px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] lg:hidden"><p className="mb-2 flex items-baseline justify-between text-sm text-muted">Tổng cộng<b className="text-lg text-brand">{money(total)}</b></p>{go}</div>
    </>
  )
}
