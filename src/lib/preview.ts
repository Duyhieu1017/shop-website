import { useSyncExternalStore } from 'react'
import type { Content, Photos, PhotoSlot } from './types'

/**
 * Xem trước trong WIS (Cửa hàng học liệu > Website): WIS nhúng website, gửi nội dung nháp sang; bấm vào một chỗ thì báo lại cho WIS.
 * Chỉ bật khi trang nằm trong khung của một địa chỉ ở `VITE_WIS_ORIGINS`. Khách mở bình thường thì phần này không chạy.
 */
const ALLOWED = String(import.meta.env.VITE_WIS_ORIGINS ?? '').split(/[\s,]+/).filter(Boolean)
const originOf = (url: string) => { try { return new URL(url).origin } catch { return '' } }
const host = window.parent === window ? '' : (location.ancestorOrigins?.[0] ?? originOf(document.referrer))
export const WIS = ALLOWED.includes(host) ? host : ''

/** Tin WIS gửi. `jump` tăng mỗi lần WIS muốn cuộn tới chỗ đang sửa. Ảnh chưa lưu gửi thẳng tệp. */
export interface Shown { type: 'shop-show'; page: string; zone: string; field: string; jump: number; content: Partial<Content>; photos: Partial<Photos> }
type Sent = Omit<Shown, 'photos'> & { photos: Partial<Record<PhotoSlot, string | File | null>> }
export type Tell = { type: 'shop-ready' } | { type: 'shop-pick'; zone: string; field: string }

let shown: Shown | null = null
const listeners = new Set<() => void>()
/** WIS gửi lại tệp ảnh ở mỗi lần gõ và trình duyệt chép tệp mới mỗi lần: cùng một tệp thì giữ đường dẫn cũ để ảnh không nháy. */
const files = new Map<string, { id: string; url: string }>()
function urlOf(slot: string, file: File) {
  const id = [file.name, file.size, file.lastModified].join('|')
  const old = files.get(slot)
  if (old?.id === id) return old.url
  if (old) URL.revokeObjectURL(old.url)
  const url = URL.createObjectURL(file)
  files.set(slot, { id, url })
  return url
}

export const tell = (message: Tell) => WIS && window.parent.postMessage(message, WIS)

/** Bắt đầu nghe WIS. Trả hàm thôi nghe. */
export function listen() {
  const on = (e: MessageEvent) => {
    if (e.origin !== WIS || e.source !== window.parent || e.data?.type !== 'shop-show') return
    const sent = e.data as Sent
    shown = { ...sent, photos: Object.fromEntries(Object.entries(sent.photos).map(([slot, p]) => [slot, p instanceof File ? urlOf(slot, p) : p])) }
    listeners.forEach((f) => f())
  }
  window.addEventListener('message', on)
  tell({ type: 'shop-ready' })
  return () => window.removeEventListener('message', on)
}

export const useShown = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f) }, () => shown)

/** Ghép bản nháp của WIS lên nội dung đã lưu. */
export function withDraft<T extends { content: Content | null; photos: Photos }>(state: T, draft: Shown | null): T {
  if (!draft) return state
  return { ...state, photos: { ...state.photos, ...draft.photos }, content: state.content && { ...state.content, ...draft.content } }
}
