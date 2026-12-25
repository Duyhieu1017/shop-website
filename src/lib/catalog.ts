import { useEffect, useSyncExternalStore } from 'react'
import { api, messageOf } from './api'
import { plain } from './format'
import { useShown, withDraft } from './preview'
import type { BankAccount, Content, Level, Product, Photos } from './types'

/** Danh mục trên website. Kho xếp hàng theo nhóm lớn (Đồng phục…), nên danh mục nhỏ suy từ tên hàng rồi mới tới tên nhóm. */
export const CATEGORIES = [
  { id: 'polo', label: 'Áo polo', column: 'shirt', match: /\bpolo\b/ },
  { id: 'so-mi', label: 'Sơ mi', column: 'shirt', match: /\bso mi\b/ },
  { id: 'ao-khoac', label: 'Áo khoác, vest', column: 'shirt', match: /\b(khoac|vest|blazer|gile|ao len)\b/ },
  { id: 'quan-vay', label: 'Quần, chân váy', column: 'pants', match: /\b(chan vay|vay|quan(?! ao))\b/ },
  { id: 'the-thao', label: 'Đồ thể thao', column: 'pants', match: /\b(the thao|the duc|boi)\b/ },
  { id: 'phu-kien', label: 'Phụ kiện', column: 'pants', match: /\b(phu kien|ca vat|no co|tat|that lung|mu|balo)\b/ },
  { id: 'tui-ngu', label: 'Túi ngủ', column: 'other', match: /\btui ngu\b/ },
  { id: 'vo', label: 'Vở học liệu', column: 'other', match: /\b(vo|hoc pham|hoc lieu)\b/ },
  { id: 'sach', label: 'Sách giáo khoa', column: 'other', match: /\b(sach|sgk)\b/ },
] as const

export type CategoryId = (typeof CATEGORIES)[number]['id']
export const UNIFORM: string[] = ['polo', 'so-mi', 'ao-khoac', 'quan-vay', 'the-thao', 'phu-kien']
/** Loại gộp: ô lớn ở trang chủ và hai ô chương trình sách. */
export const GROUPS: Record<string, string> = { 'dong-phuc': 'Đồng phục', 'sach-viet-nam': 'Sách chương trình Việt Nam', 'sach-quoc-te': 'Sách chương trình Quốc tế' }

const SPORT = CATEGORIES.find((c) => c.id === 'the-thao')!
export function categoryOf(p: Product): CategoryId | null {
  const title = plain(p.title)
  if (SPORT.match.test(title)) return 'the-thao' // «Quần thể thao» là đồ thể thao, không phải quần đồng phục
  return (CATEGORIES.find((c) => c.match.test(title)) ?? CATEGORIES.find((c) => c.match.test(plain(p.group_title))))?.id ?? null
}

export function inCategory(p: Product, id: string) {
  if (!id) return true
  const mine = categoryOf(p)
  if (id === 'dong-phuc') return (mine !== null && UNIFORM.includes(mine)) || plain(p.group_title).includes('dong phuc')
  if (id === 'sach-quoc-te') return mine === 'sach' && plain(p.group_title).includes('quoc te')
  if (id === 'sach-viet-nam') return mine === 'sach' && !plain(p.group_title).includes('quoc te')
  return mine === id
}

export const labelOf = (id: string) => GROUPS[id] ?? CATEGORIES.find((c) => c.id === id)?.label ?? ''
export const inStock = (p: Product) => p.sizes.some((s) => s.left > 0)
export const LEVELS: Record<Level, { label: string; dot: string; color: string }> = {
  '1': { label: 'Cấp 1', dot: 'bg-level-1', color: 'cam' },
  '2': { label: 'Cấp 2', dot: 'bg-level-2', color: 'xanh' },
  '3': { label: 'Cấp 3', dot: 'bg-level-3', color: 'xanh lime' },
}
export const GENDERS = { boy: 'Nam', girl: 'Nữ' } as const
export const newestFirst = (a: Product, b: Product) => b.created.localeCompare(a.created)

/** Nội dung lần tải trước, để mở trang là có chữ ngay trong lúc chờ máy chủ. */
const CONTENT_KEY = 'shop-content'
function lastContent(): Content | null {
  try {
    const saved = JSON.parse(localStorage.getItem(CONTENT_KEY) ?? 'null') as Content | null
    return saved?.contact && saved.slide_1 && saved.pay && saved.return && saved.about ? saved : null
  } catch { return null }
}
function keepContent(content: Content) {
  try { localStorage.setItem(CONTENT_KEY, JSON.stringify(content)) } catch { /* trình duyệt chặn lưu: lần sau chờ máy chủ */ }
  return content
}

interface State { products: Product[] | null; classes: string[]; emails: string[]; photos: Photos; content: Content | null; bank: BankAccount[]; error: string }
let state: State = { products: null, classes: [], emails: [], photos: {}, content: lastContent(), bank: [], error: '' }
let loading: Promise<void> | null = null
const listeners = new Set<() => void>()
const set = (next: State) => { state = next; listeners.forEach((f) => f()) }

/** URL ảnh ký có hạn 1 giờ: quá 30 phút thì tải lại khi khách chuyển trang. */
let loadedAt = 0
export function loadCatalog(force = false) {
  if (loading || (!force && state.products && Date.now() - loadedAt < 30 * 60_000)) return
  loading = api.catalog()
    .then((d) => { loadedAt = Date.now(); set({ products: d.products, classes: d.classes, emails: d.emails ?? [], photos: d.photos ?? {}, content: keepContent(d.content), bank: d.bank ?? [], error: '' }) })
    .catch((e) => set({ ...state, error: messageOf(e) }))
    .finally(() => { loading = null })
}

export const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`

export function useCatalog() {
  useEffect(() => loadCatalog(), [])
  const now = useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f) }, () => state)
  return withDraft(now, useShown())
}
