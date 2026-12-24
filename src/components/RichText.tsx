import type { ReactNode } from 'react'

const bold = (text: string): ReactNode[] => text.split(/\*\*(.+?)\*\*/g).map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x))
const BULLET = /^[-•]\s+/, NUMBER = /^\d+[.)]\s+/

/** Chữ nhiều dòng cửa hàng gõ ở WIS: dòng trống tách đoạn, `- ` gạch đầu dòng, `1. ` đánh số, `**đậm**`. Không nhận HTML. */
export function RichText({ text }: { text: string }) {
  const parts: { kind: 'p' | 'ul' | 'ol'; lines: string[]; start: number }[] = []
  let open = false
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) { open = false; continue }
    const kind = BULLET.test(line) ? 'ul' : NUMBER.test(line) ? 'ol' : 'p'
    const last = parts.at(-1)
    const clean = kind === 'p' ? line : line.replace(kind === 'ul' ? BULLET : NUMBER, '')
    if (last?.kind === kind && open) last.lines.push(clean)
    else parts.push({ kind, lines: [clean], start: kind === 'ol' ? parseInt(line) : 1 })
    open = true
  }
  return parts.map(({ kind, lines, start }, i) => {
    if (kind === 'p') return <p key={i} className="whitespace-pre-line">{bold(lines.join('\n'))}</p>
    const items = lines.map((x, j) => <li key={j}>{bold(x)}</li>)
    return kind === 'ul' ? <ul key={i} className="flex list-disc flex-col gap-2 pl-5">{items}</ul> : <ol key={i} start={start} className="flex list-decimal flex-col gap-2 pl-5">{items}</ol>
  })
}
