import { useEffect, useState } from 'react'

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

let seen: IntersectionObserver | undefined
const watch = () => (seen ??= new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return
  ;(e.target as HTMLElement).dataset.reveal = 'in'
  seen!.unobserve(e.target)
}), { rootMargin: '0px 0px -40px' }))

/** Gắn vào `ref`: đang trong màn hình thì hiện dần ngay, ở dưới màn hình thì chờ cuộn tới. Thứ tự hiện lấy từ biến CSS `--i`. */
export function reveal(el: HTMLElement | null) {
  if (!el || calm()) return
  if (el.getBoundingClientRect().top < innerHeight) { el.dataset.reveal = 'in'; return }
  el.dataset.reveal = 'wait'
  watch().observe(el)
  return () => seen?.unobserve(el)
}

/** Giữ giá trị cuối thêm `ms` sau khi đã tắt, để phần đang đóng còn nội dung mà chạy hết chuyển động. */
export function useLinger<T>(value: T | null, ms: number): T | null {
  const [last, setLast] = useState(value)
  if (value !== null && value !== last) setLast(value)
  useEffect(() => {
    if (value !== null || last === null) return
    const t = setTimeout(() => setLast(null), ms)
    return () => clearTimeout(t)
  }, [value, last, ms])
  return value ?? last
}
