import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useCatalog } from '@/lib/catalog'
import { listen, tell, useShown } from '@/lib/preview'

const NAME = /^[a-z0-9_]+$/
/* Viền vẽ ở lớp phủ để ảnh nền của khối không che mất. */
const HINT = `
:where([data-edit]) { position: relative }
[data-edit], [data-edit] * { cursor: pointer }
[data-edit]:not(button)::after { content: ''; position: absolute; inset: 0; z-index: 20; pointer-events: none; border: 2px dashed transparent; transition: border-color .15s }
[data-edit]:hover::after { border-color: rgb(240 80 35 / .7) }
`
/** Viền chỗ đang sửa và tô chữ của ô đang gõ. Dùng luật CSS thay vì gắn lớp vào thẻ, để trang vẽ lại không làm mất. */
const mark = (zone: string, field: string) => (NAME.test(zone) ? `
[data-edit="${zone}"]:not(button)::after { border: 3px solid #f05023 }
${NAME.test(field) ? `[data-edit="${zone}"] [data-field="${field}"] { background: linear-gradient(transparent 10%, #ffe08a 10% 90%, transparent 90%); color: #002855 }` : ''}` : '')

/** Chỉ nạp khi website nằm trong WIS: chặn mọi lượt bấm, báo WIS chỗ vừa bấm, mở và cuộn tới chỗ WIS đang sửa. */
export default function Preview() {
  const shown = useShown()
  const go = useNavigate()
  const { pathname } = useLocation()
  const ready = !!useCatalog().content
  const { page, zone = '', field = '', jump } = shown ?? {}

  useEffect(() => {
    const stop = listen()
    const click = (e: MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      const at = e.target instanceof Element ? e.target : null
      const area = at?.closest<HTMLElement>('[data-edit]')
      if (!area) return
      const spot = at?.closest<HTMLElement>('[data-field]')
      tell({ type: 'shop-pick', zone: area.dataset.edit!, field: spot && area.contains(spot) ? spot.dataset.field! : '' })
    }
    const block = (e: Event) => { e.preventDefault(); e.stopPropagation() }
    window.addEventListener('click', click, true)
    window.addEventListener('submit', block, true)
    return () => { stop(); window.removeEventListener('click', click, true); window.removeEventListener('submit', block, true) }
  }, [])

  useEffect(() => { if (page?.startsWith('/') && page !== pathname) void go(page, { replace: true }) }, [page, pathname, go])

  useEffect(() => {
    if (!jump || !ready || !NAME.test(zone) || page !== pathname) return
    let left = 40 // trang con tải chậm: chờ tối đa 4 giây
    const timer = setInterval(() => {
      const el = document.querySelector(`main [data-edit="${zone}"]`)
      const spot = NAME.test(field) ? document.querySelector(`main [data-edit="${zone}"] [data-field="${field}"]`) : null
      const box = spot?.getBoundingClientRect()
      if (spot && box) { if (box.top < 104 || box.bottom > innerHeight - 40) spot.scrollIntoView({ block: 'center' }) }
      else if (el) el.scrollIntoView({ block: el.clientHeight > innerHeight - 160 ? 'start' : 'center' })
      if (el || !--left) clearInterval(timer)
    }, 100)
    return () => clearInterval(timer)
  }, [jump, zone, field, page, pathname, ready])

  return <style>{HINT + mark(zone, field)}</style>
}
