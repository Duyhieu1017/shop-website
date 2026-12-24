import { inCategory, newestFirst } from './catalog'
import { plain } from './format'
import type { Level, Product } from './types'

export interface Filters { loai: string; cap: string[]; danhCho: string; size: string[]; gia: string; sapXep: string; tim: string; set: string; trang: number }

export const PRICES = [['duoi-100', 'Dưới 100.000 ₫', 0, 99_999], ['100-500', '100.000 – 500.000 ₫', 100_000, 500_000], ['tren-500', 'Trên 500.000 ₫', 500_001, Infinity]] as const
export const SORTS = [['', 'Mặc định'], ['moi', 'Mới nhất'], ['gia-tang', 'Giá thấp đến cao'], ['gia-giam', 'Giá cao đến thấp']] as const
export const PAGE = 12

const list = (v: string | null) => (v ? v.split('~').filter(Boolean) : [])
export const readFilters = (q: URLSearchParams): Filters => ({
  loai: q.get('loai') ?? '', cap: list(q.get('cap')), danhCho: q.get('danh-cho') ?? '', size: list(q.get('size')), gia: q.get('gia') ?? '',
  sapXep: q.get('sap-xep') ?? '', tim: (q.get('tim') ?? '').slice(0, 60), set: q.get('set') ?? '', trang: Math.max(1, Number.parseInt(q.get('trang') ?? '1', 10) || 1),
})
export function writeFilters(f: Filters) {
  const q = new URLSearchParams()
  const put = (k: string, v: string) => v && q.set(k, v)
  put('loai', f.loai); put('tim', f.tim); put('set', f.set); put('cap', f.cap.join('~')); put('danh-cho', f.danhCho); put('size', f.size.join('~')); put('gia', f.gia); put('sap-xep', f.sapXep)
  if (f.trang > 1) q.set('trang', String(f.trang))
  return q
}
export const activeCount = (f: Filters) => f.cap.length + f.size.length + (f.danhCho ? 1 : 0) + (f.gia ? 1 : 0)

/** Hàng chưa ghi cấp học / nam nữ thì dùng chung cho mọi em nên luôn khớp. */
export function applyFilters(all: Product[], f: Filters) {
  const band = PRICES.find(([id]) => id === f.gia)
  const key = plain(f.tim)
  const out = all.filter((p) =>
    inCategory(p, f.loai) && (!key || plain(p.title).includes(key)) && (!f.set || p.sets.includes(f.set as 'boy' | 'girl')) &&
    (!f.cap.length || !p.levels.length || p.levels.some((l: Level) => f.cap.includes(l))) &&
    (!f.danhCho || !p.gender || p.gender === f.danhCho) &&
    (!f.size.length || p.sizes.some((s) => f.size.includes(s.size))) &&
    (!band || p.sizes.some((s) => s.price >= band[2] && s.price <= band[3])))
  if (f.sapXep === 'moi') out.sort(newestFirst)
  if (f.sapXep === 'gia-tang') out.sort((a, b) => a.price_min - b.price_min)
  if (f.sapXep === 'gia-giam') out.sort((a, b) => b.price_max - a.price_max)
  return out
}
