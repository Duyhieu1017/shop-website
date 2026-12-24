import clsx from 'clsx'

const FILES = import.meta.glob<string>('../assets/icons/*.svg', { eager: true, query: '?url', import: 'default' })
const url = (name: string) => FILES[`../assets/icons/${name}.svg`]

export type IconName =
  | 'book' | 'box' | 'call' | 'cart' | 'check' | 'chevron-down' | 'chevron-left' | 'chevron-right' | 'clock' | 'close' | 'filter' | 'heart' | 'image'
  | 'layout' | 'menu' | 'message' | 'minus' | 'pen-ruler' | 'plus' | 'ruler' | 'scan' | 'school' | 'search' | 'shield' | 'store' | 'swap'

/** Icon Iconly lấy từ Figma, tô theo màu chữ. */
export function Icon({ name, size = 24, className }: { name: IconName; size?: number; className?: string }) {
  const mask = `url("${url(name)}") center / contain no-repeat`
  return <span aria-hidden className={clsx('inline-block shrink-0 bg-current', className)} style={{ width: size, height: size, mask, WebkitMask: mask }} />
}
