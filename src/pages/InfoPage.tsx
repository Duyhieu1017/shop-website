import { useEffect, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { RichText } from '@/components/RichText'
import { Crumbs, LinkButton, Waiting } from '@/components/ui'
import { loadCatalog, useCatalog } from '@/lib/catalog'
import type { BankAccount, Content } from '@/lib/types'
import { reveal } from '@/lib/motion'
import { useTitle } from '@/lib/useTitle'

/** [neo trên đường dẫn, phần nội dung, phần thêm dưới chữ] */
const PARTS: [string, 'buy' | 'pay' | 'receive' | 'return' | 'size', ((c: Content, bank: BankAccount[]) => ReactNode)?][] = [
  ['mua-hang', 'buy'],
  ['thanh-toan', 'pay', ({ pay }, bank) => (
    <>
      {bank.length > 0 && <div data-edit="bank" className="flex flex-col gap-5 bg-soft p-5 lg:p-6"><h3 className="font-bold">Chuyển khoản khi mua trực tiếp tại quầy</h3>
        {bank.map((b) => <div key={b.bank + b.number}>{b.label && <p className="mb-2 font-semibold">{b.label}</p>}<dl className="grid gap-x-6 gap-y-2 sm:grid-cols-[160px_1fr]">
          {([['Chủ tài khoản', b.owner], ['Số tài khoản', b.number], ['Ngân hàng', b.bank], ['Nội dung', b.memo]] as const).map(([k, v]) => v && <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="font-semibold break-words">{v}</dd></div>)}
        </dl></div>)}
      </div>}
      <p><span data-field="counter">{pay.counter}</span></p>
    </>
  )],
  ['nhan-hang', 'receive'],
  ['doi-size', 'return'],
  ['bang-size', 'size', () => <LinkButton look="outline" to="/san-pham?loai=dong-phuc" className="self-start px-6! py-3!">Xem đồng phục</LinkButton>],
]

export default function InfoPage() {
  useTitle('Thông tin')
  const { hash } = useLocation()
  const { content, bank, error } = useCatalog()
  const ready = !!content
  useEffect(() => { if (hash && ready) document.getElementById(hash.slice(1))?.scrollIntoView() }, [hash, ready])
  if (!content) return <Waiting error={error} onRetry={() => loadCatalog(true)} />
  return (
    <div className="wrap pb-10">
      <Crumbs items={[['Trang chủ', '/'], ['Thông tin']]} />
      <h1 className="text-[28px] font-extrabold text-brand lg:text-[40px]">Thông tin mua hàng</h1>
      <div className="mt-6 lg:mt-12 lg:grid lg:grid-cols-[260px_minmax(0,800px)] lg:gap-20">
        <nav aria-label="Mục lục" className="no-bar sticky top-14 z-10 -mx-4 flex gap-6 self-start overflow-x-auto border-b border-line bg-white px-4 text-[15px] font-semibold whitespace-nowrap lg:top-28 lg:mx-0 lg:flex-col lg:gap-0 lg:border-0 lg:px-0">
          {PARTS.map(([id, part]) => <a key={id} href={`#${id}`} className="py-3 text-muted hover:text-brand lg:border-b lg:border-line lg:py-4">{content[part].title}</a>)}
        </nav>
        <div className="flex flex-col gap-12 pt-8 text-base leading-7 lg:gap-16 lg:pt-0">{PARTS.map(([id, part, more]) => <section key={id} id={id} data-edit={part} ref={reveal} aria-labelledby={`${id}-t`}><h2 id={`${id}-t`} className="mb-4 text-xl font-extrabold text-brand lg:text-[28px]"><span data-field="title">{content[part].title}</span></h2><div className="flex flex-col gap-4"><div data-field="text" className="flex flex-col gap-4"><RichText text={content[part].text} /></div>{more?.(content, bank)}</div></section>)}</div>
      </div>
    </div>
  )
}
