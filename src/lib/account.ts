import { useSyncExternalStore } from 'react'
import { dropDraft } from './draft'
import type { Profile } from './types'

/** Phiên đăng nhập của phụ huynh, chỉ dùng cho cửa hàng. Máy khách chỉ lưu token và tên; số điện thoại, email, các con đọc lại từ máy chủ mỗi lần mở trang. */
interface Account { token: string; name: string; profile: Profile | null; asking: boolean }
const KEY = 'shop.login'
const OUT = { token: '', name: '', profile: null }

function read(): Pick<Account, 'token' | 'name' | 'profile'> {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}')
    return typeof raw?.token === 'string' && raw.token ? { token: raw.token, name: String(raw.name ?? ''), profile: null } : OUT
  } catch {
    return OUT
  }
}

let now: Account = { ...read(), asking: false }
const listeners = new Set<() => void>()
function set(next: Partial<Account>, save = true) {
  if (now.token && next.token === '') dropDraft() // trang thanh toán đang mở thì tự lưu lại phần phụ huynh gõ
  now = { ...now, ...next }
  if (save) try { if (now.token) localStorage.setItem(KEY, JSON.stringify({ token: now.token, name: now.name })); else localStorage.removeItem(KEY) } catch { /* trình duyệt chặn lưu: phiên chỉ sống trong tab */ }
  listeners.forEach((f) => f())
}
window.addEventListener('storage', (e) => { if (e.key === KEY && read().token !== now.token) set(read(), false) })

export const account = {
  token: () => now.token,
  /** Mở bảng đăng nhập. */
  ask: () => set({ asking: true }, false),
  close: () => set({ asking: false }, false),
  enter: (token: string, profile: Profile) => set({ token, name: profile.name, profile, asking: false }),
  /** Hồ sơ vừa đọc lại; phiên đã đổi trong lúc chờ thì bỏ qua. */
  know: (token: string, profile: Profile) => { if (token === now.token) set({ name: profile.name, profile }) },
  leave: () => set(OUT),
}

export const useAccount = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f) }, () => now)
