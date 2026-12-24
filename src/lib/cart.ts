import { useSyncExternalStore } from 'react'

export interface CartLine { item: string; qty: number }
export const MAX_QTY = 20
export const MAX_LINES = 30
const KEY = 'shop.cart'

function read(): CartLine[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) || '[]')
    if (!Array.isArray(raw)) return []
    return raw
      .filter((l): l is CartLine => typeof l?.item === 'string' && Number.isInteger(l?.qty) && l.qty > 0)
      .map((l) => ({ item: l.item, qty: Math.min(l.qty, MAX_QTY) }))
      .slice(0, MAX_LINES)
  } catch {
    return []
  }
}

let lines = read()
const listeners = new Set<() => void>()
function set(next: CartLine[], save = true) {
  lines = next
  if (save) try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* trình duyệt chặn lưu: giỏ chỉ sống trong tab */ }
  listeners.forEach((f) => f())
}
window.addEventListener('storage', (e) => { if (e.key === KEY) set(read(), false) })

export const cart = {
  /** → false khi giỏ đã đủ số loại hàng. */
  add(item: string, qty: number) {
    const old = lines.find((l) => l.item === item)
    if (!old && lines.length >= MAX_LINES) return false
    set(old ? lines.map((l) => (l === old ? { item, qty: Math.min(l.qty + qty, MAX_QTY) } : l)) : [...lines, { item, qty }])
    return true
  },
  /** Thêm mỗi thứ một món, tất cả hoặc không: → false khi giỏ không đủ chỗ. */
  addAll(items: string[]) {
    const fresh = items.filter((i) => !lines.some((l) => l.item === i))
    if (lines.length + fresh.length > MAX_LINES) return false
    set([...lines.map((l) => (items.includes(l.item) ? { ...l, qty: Math.min(l.qty + 1, MAX_QTY) } : l)), ...fresh.map((item) => ({ item, qty: 1 }))])
    return true
  },
  /** Đổi size tại chỗ; size mới đã có trong giỏ thì gộp số lượng. */
  swap(from: string, to: string) {
    const old = lines.find((l) => l.item === from)
    if (!old || from === to) return
    const twin = lines.find((l) => l.item === to)
    set(lines.filter((l) => l !== twin).map((l) => (l === old ? { item: to, qty: Math.min(old.qty + (twin?.qty ?? 0), MAX_QTY) } : l)))
  },
  setQty: (item: string, qty: number) => set(lines.map((l) => (l.item === item ? { item, qty: Math.max(1, Math.min(qty, MAX_QTY)) } : l))),
  remove: (...items: string[]) => set(lines.filter((l) => !items.includes(l.item))),
  replace: (next: CartLine[]) => set(next),
}

export function useCart() {
  const now = useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f) }, () => lines)
  return { lines: now, count: now.reduce((n, l) => n + l.qty, 0) }
}
