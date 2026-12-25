import { lazy } from 'react'
import { createBrowserRouter } from 'react-router'
import { Broken, Layout, Missing } from '@/components/Layout'
import HomePage from '@/pages/HomePage'

const ListPage = lazy(() => import('@/pages/ListPage'))
const ProductPage = lazy(() => import('@/pages/ProductPage'))
const CartPage = lazy(() => import('@/pages/CartPage'))
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage'))
const ResultPage = lazy(() => import('@/pages/ResultPage'))
const ReturnPage = lazy(() => import('@/pages/ResultPage').then((m) => ({ default: m.ReturnPage })))
const OrderPage = lazy(() => import('@/pages/OrderPage'))
const MyOrdersPage = lazy(() => import('@/pages/MyOrdersPage'))
const AboutPage = lazy(() => import('@/pages/AboutPage'))
const InfoPage = lazy(() => import('@/pages/InfoPage'))
const ContactPage = lazy(() => import('@/pages/ContactPage'))

export const router = createBrowserRouter([{
  element: <Layout />,
  errorElement: <Broken />,
  children: [
    { path: '/', element: <HomePage /> },
    { path: '/san-pham', element: <ListPage /> },
    { path: '/san-pham/:id', element: <ProductPage /> },
    { path: '/gio-hang', element: <CartPage /> },
    { path: '/thanh-toan', element: <CheckoutPage /> },
    { path: '/ket-qua', element: <ReturnPage /> },
    { path: '/ket-qua/:key', element: <ResultPage /> },
    { path: '/don-hang/:key', element: <OrderPage /> },
    { path: '/don-hang-cua-toi', element: <MyOrdersPage /> },
    { path: '/gioi-thieu', element: <AboutPage /> },
    { path: '/thong-tin', element: <InfoPage /> },
    { path: '/lien-he', element: <ContactPage /> },
    { path: '*', element: <Missing /> },
  ],
}])
