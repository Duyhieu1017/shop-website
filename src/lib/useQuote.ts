import { useCallback, useEffect, useState } from 'react'
import { api, messageOf } from './api'
import { useCart, type CartLine } from './cart'
import { pendingKey } from './draft'
import type { QuoteItem } from './types'

export interface QuotedLine extends CartLine { info: QuoteItem | null }

/** Giỏ hàng kèm tên, giá, số còn bán lấy từ máy chủ; trình duyệt không giữ giá. */
export function useQuote() {
  const { lines, count } = useCart()
  const [known, setKnown] = useState<Record<string, QuoteItem | null>>({})
  const [error, setError] = useState('')
  const [round, setRound] = useState(0)
  const key = lines.map((l) => l.item).join('|')
  useEffect(() => {
    if (!key) return
    let live = true
    const items = key.split('|')
    api.quote(items, pendingKey.get() ?? '')
      .then((d) => { if (live) { setError(''); setKnown(Object.fromEntries(items.map((i) => [i, d.items.find((x) => x.item === i) ?? null]))) } })
      .catch((e) => live && setError(messageOf(e)))
    return () => { live = false }
  }, [key, round])
  const reload = useCallback(() => setRound((n) => n + 1), [])
  /** Điền trước thông tin của món vừa đổi size để trang không nháy; máy chủ trả lời sau vẫn ghi đè. */
  const seed = useCallback((info: QuoteItem) => setKnown((k) => ({ ...k, [info.item]: info })), [])
  const quoted: QuotedLine[] = lines.map((l) => ({ ...l, info: known[l.item] ?? null }))
  const ready = lines.every((l) => l.item in known)
  const good = quoted.filter((l): l is QuotedLine & { info: QuoteItem } => l.info !== null)
  return { quoted, ready, error, reload, seed, count, total: good.reduce((n, l) => n + l.qty * l.info.price, 0), blocked: ready && quoted.some((l) => !l.info || l.info.left < l.qty) }
}
