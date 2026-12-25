import type { Product } from './types'

export const money = (v: number) => `${Math.round(v).toLocaleString('vi-VN')} ₫`
export const priceOf = (p: Product) => (p.price_min === p.price_max ? money(p.price_min) : `${money(p.price_min)} – ${money(p.price_max)}`)

/** «Áo Polo» → «ao polo» để tìm không dấu. */
export const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase()

/** Giờ máy chủ «2026-12-24 14:05:00» là giờ Việt Nam: tách chữ, không đổi múi giờ. */
export function stamp(value: string | null | undefined) {
  if (!value) return ''
  const [d, t] = value.split(' ')
  const [y, m, day] = d.split('-')
  return `${t.slice(0, 5)}, ${day}/${m}/${y}`
}

/** «0912345678» → «0912 345 678». */
export const phoneText = (v: string) => v.replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3')

/** «S–2XL» hoặc cỡ duy nhất. */
export function sizeRange(p: Product) {
  const names = p.sizes.map((s) => s.size).filter(Boolean)
  if (!names.length) return ''
  return names.length === 1 ? `Size ${names[0]}` : `Size ${names[0]}–${names[names.length - 1]}`
}
