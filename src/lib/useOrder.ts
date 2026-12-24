import { useCallback, useEffect, useState } from 'react'
import { api, messageOf } from './api'
import type { OrderView } from './types'

const EVERY = 5000
const TIMES = 180 // 15 phút, bằng thời gian giữ hàng

/** Đọc đơn; đang chờ ngân hàng báo thì hỏi lại mỗi 5 giây. */
export function useOrder(key: string) {
  const [order, setOrder] = useState<OrderView | null>(null)
  const [error, setError] = useState('')
  const [round, setRound] = useState(0)
  useEffect(() => {
    let live = true
    let timer = 0
    let left = TIMES
    const ask = () => api.order(key)
      .then((o) => { if (!live) return; setOrder(o); setError(''); if (o.state === 'pending' && left-- > 0) timer = window.setTimeout(ask, EVERY) })
      .catch((e) => { if (!live) return; setError(messageOf(e)); if (left-- > TIMES - 3) timer = window.setTimeout(ask, EVERY) })
    ask()
    return () => { live = false; window.clearTimeout(timer) }
  }, [key, round])
  return { order: order?.key === key ? order : null, error, reload: useCallback(() => setRound((n) => n + 1), []) }
}
