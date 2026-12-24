import logo from '@/assets/logo-white.webp'

const SCHOOLS = [
  { name: 'Wellspring Hanoi', phone: '(+84) 24 7305 8668', address: 'No 95 Ai Mo St., Bo De Ward, Ha Noi', admissions: '(+84) 973 759 229', email: 'tuyensinh@wellspring.edu.vn' },
  { name: 'Wellspring Saigon', phone: '(+84) 28 3840 9292', address: 'No. 1, D4 St., Saigon Pearl, 92 Nguyen Huu Canh St., Thanh My Tay Ward, Ho Chi Minh City', admissions: '(+84) 937 099 229', email: 'admissions@wellspringsaigon.edu.vn' },
  { name: 'Wellspring Saigon South', phone: '(+84) 28 3638 9292', address: 'No. 220 Ha Huy Tap St., Phu My Hung, Tan Hung Ward, Ho Chi Minh City', admissions: '(+84) 917 409 229', email: 'admissions.sgs@wellspringsaigon.edu.vn' },
]

const Phone = ({ n }: { n: string }) => <a href={`tel:${n.replace(/[^\d+]/g, '')}`} className="hover:underline">{n}</a>

/** Chân trang của trang Thư viện (repo library, `components/Footer.tsx`), chữ và màu theo token của shop. */
export const Footer = () => (
  <footer lang="en" className="mt-10 bg-brand py-12 text-white lg:py-20">
    <div className="wrap flex flex-col items-center gap-12 min-[1200px]:flex-row min-[1200px]:gap-[clamp(40px,4.5vw,72px)]">
      <img src={logo} alt="Wellspring" width={800} height={367} loading="lazy" className="h-32 w-auto shrink-0 min-[1200px]:h-[clamp(104px,9.4vw,136px)]" />
      <div className="w-full flex-1 text-center sm:text-left">
        <h2 className="mb-6 text-center text-xl font-extrabold uppercase sm:text-left lg:mb-8 lg:text-2xl">Wellspring International Bilingual Schools</h2>
        <div className="grid gap-x-6 gap-y-6 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {SCHOOLS.map((s) => (
            <div key={s.name} className="row-span-3 mb-6 grid min-w-0 grid-rows-subgrid sm:mb-0">
              <h3 className="text-lg font-bold">{s.name}</h3>
              <div className="flex flex-col gap-1"><p><Phone n={s.phone} /></p><p>{s.address}</p></div>
              <div className="flex flex-col gap-1"><h4 className="mb-1 text-lg font-bold">Admissions</h4><p><Phone n={s.admissions} /></p><p className="break-words"><a href={`mailto:${s.email}`} className="hover:underline">{s.email}</a></p></div>
            </div>
          ))}
        </div>
        <p className="mt-8 border-t border-white/10 pt-6 text-sm lg:mt-6 lg:border-0 lg:pt-0"><a href="https://www.wellspring.edu.vn" target="_blank" rel="noreferrer" className="hover:underline">www.wellspring.edu.vn</a></p>
      </div>
    </div>
  </footer>
)
