import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import clsx from 'clsx'
import { RichText } from '@/components/RichText'
import { LinkButton, Photo, Waiting } from '@/components/ui'
import { inCategory, loadCatalog, useCatalog } from '@/lib/catalog'
import { reveal } from '@/lib/motion'
import { useTitle } from '@/lib/useTitle'

const HAS = [['dong-phuc', 1, 'bg-peach'], ['vo', 2, 'bg-sky'], ['tui-ngu', 3, 'bg-mint']] as const
const HOW = [1, 2, 3, 4] as const

export default function AboutPage() {
  useTitle('Giới thiệu')
  const { products, photos, content, error } = useCatalog()
  const c = content?.about
  if (!c) return <Waiting error={error} onRetry={() => loadCatalog(true)} />
  return (
    <>
      <div data-edit="about_intro" data-field="about"><Photo src={photos.about} alt="Quầy Dịch vụ Học sinh" className="h-[280px] w-full lg:h-[560px]" /></div>
      <div className="wrap flex flex-col gap-16 py-12 lg:gap-24 lg:py-20">
        <section ref={reveal} data-edit="about_intro" className="grid gap-6 lg:grid-cols-2 lg:gap-16"><h1 className="text-[34px] leading-tight font-extrabold text-brand lg:text-5xl lg:leading-[56px]"><span data-field="title">{c.title}</span></h1><div data-field="text" className="flex flex-col gap-5 text-base leading-7 lg:text-[19px] lg:leading-8"><RichText text={c.text} /></div></section>
        <section data-edit="about_has"><h2 className="mb-6 text-2xl font-extrabold text-brand lg:text-[32px]"><span data-field="has_title">{c.has_title}</span></h2><div className="grid gap-4 lg:grid-cols-3">{HAS.map(([id, n, bg]) => {
          const image = products?.find((p) => inCategory(p, id))?.image
          return <Link key={id} ref={reveal} style={{ '--i': n - 1 } as CSSProperties} to={`/san-pham?loai=${id}`} className="group"><span className={clsx('grid h-[240px] place-items-center p-8 lg:h-[340px]', bg)}>{image && <img src={image} alt="" loading="lazy" className="h-full max-h-[240px] object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105" />}</span><h3 className="mt-4 text-xl font-extrabold text-brand"><span data-field={`has_${n}_title`}>{c[`has_${n}_title`]}</span></h3><p className="mt-1 text-[15px] text-muted"><span data-field={`has_${n}_text`}>{c[`has_${n}_text`]}</span></p></Link>
        })}</div></section>
        <section data-edit="about_how"><h2 className="mb-6 text-2xl font-extrabold text-brand lg:text-[32px]"><span data-field="how_title">{c.how_title}</span></h2><ol className="grid gap-6 lg:grid-cols-4">{HOW.map((n) => <li key={n} ref={reveal} style={{ '--i': n - 1 } as CSSProperties} className="border-t-2 border-brand pt-5"><span className="text-sm font-bold text-muted">Bước {n}</span><h3 className="mt-1 text-lg font-extrabold"><span data-field={`how_${n}_title`}>{c[`how_${n}_title`]}</span></h3><p className="mt-1 text-[15px] text-muted"><span data-field={`how_${n}_text`}>{c[`how_${n}_text`]}</span></p></li>)}</ol></section>
        <section ref={reveal} data-edit="about_end" className="flex flex-col items-start justify-between gap-6 bg-brand p-8 text-white lg:flex-row lg:items-center lg:p-14"><h2 className="text-2xl font-extrabold lg:text-[32px]"><span data-field="end_title">{c.end_title}</span></h2><LinkButton to="/san-pham?loai=dong-phuc" className="bg-white! text-brand!"><span data-field="end_label">{c.end_label}</span></LinkButton></section>
      </div>
    </>
  )
}
