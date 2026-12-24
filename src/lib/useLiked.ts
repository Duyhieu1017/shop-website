import { useState } from 'react'

const KEY = 'shop.liked'
const read = (): string[] => { try { const v: unknown = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [] } catch { return [] } }

export function useLiked(id: string): [boolean, () => void] {
  const [on, setOn] = useState(() => read().includes(id))
  return [on, () => {
    const next = on ? read().filter((x) => x !== id) : [...read(), id]
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* bỏ qua */ }
    setOn(!on)
  }]
}
