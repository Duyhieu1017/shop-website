import { lazy, Suspense } from 'react'
import { Outlet, ScrollRestoration, useLocation, useRouteError } from 'react-router'
import { Footer } from './Footer'
import { Header } from './Header'
import { LinkButton, Loading, Notice } from './ui'
import { WIS } from '@/lib/preview'

const Preview = lazy(() => import('./Preview'))

/** Đổi trang thì trang mới hiện dần. Từ hàng này sang hàng khác vẫn là một trang, trang hàng tự lo phần chuyển. */
function Page() {
  const key = useLocation().pathname.replace(/^\/san-pham\/.+/, '/san-pham/*')
  return <div key={key} className="page-in"><Outlet /></div>
}

export const Layout = () => (
  <div className="flex min-h-dvh flex-col">
    <a href="#noi-dung" className="sr-only z-50 bg-white p-3 font-bold focus:not-sr-only focus:absolute">Tới nội dung</a>
    <Header />
    <main id="noi-dung" className="flex-1"><Suspense fallback={<Loading />}><Page /></Suspense></main>
    <Footer />
    {WIS && <Suspense><Preview /></Suspense>}
    <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname : l.key)} />
  </div>
)

export function Broken() {
  console.error(useRouteError())
  return <Notice title="Trang gặp lỗi" text="Hãy tải lại trang. Giỏ hàng của Quý phụ huynh vẫn còn."><a href="/" className="font-bold text-brand underline">Về trang chủ</a></Notice>
}

export const Missing = () => <Notice title="Không tìm thấy trang" text="Đường dẫn không đúng hoặc trang đã được gỡ."><LinkButton to="/">Về trang chủ</LinkButton></Notice>
