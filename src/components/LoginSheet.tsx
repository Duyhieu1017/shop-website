import clsx from 'clsx'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { account, useAccount } from '@/lib/account'
import { api, ApiError, messageOf } from '@/lib/api'
import { phoneText } from '@/lib/format'
import { Icon } from './Icon'
import { Button, Sheet, TextField } from './ui'

const CODE = 6
const LINK = 'self-start text-sm font-bold text-brand underline underline-offset-2'

/** Bảng đăng nhập: số điện thoại, rồi mã 6 số. Mở bằng `account.ask()` từ bất cứ đâu. */
export function LoginSheet() {
  const { asking, token, profile } = useAccount()
  useEffect(() => { // mở lại trang: đọc lại hồ sơ. Phiên hết hạn thì `api` tự thoát, mất mạng thì lần sau đọc tiếp
    if (token && !profile) api.profile().then((p) => account.know(token, p)).catch(() => {})
  }, [token, profile])
  return (
    <Sheet open={asking} onClose={account.close} label="Đăng nhập" className="inset-0 size-full lg:left-auto lg:w-[520px]">
      <Steps />
    </Sheet>
  )
}

function Steps() {
  const [phone, setPhone] = useState('')
  const [sent, setSent] = useState<{ phone: string; again: number } | null>(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [unknown, setUnknown] = useState(false)
  const [dead, setDead] = useState(false) // mã hết hạn hoặc sai quá số lần: phải lấy mã mới
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const step = sent ? 'code' : 'phone'
  useEffect(() => input.current?.focus({ preventScroll: true }), [step])

  async function run(work: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await work()
    } catch (e) {
      const code = e instanceof ApiError ? e.code : ''
      if (code === 'NO_PROFILE') setUnknown(true)
      if (code === 'CODE_EXPIRED') setDead(true)
      if (code === 'CODE_WRONG' || code === 'CODE_EXPIRED') setCode('')
      setError(messageOf(e))
      input.current?.focus()
    } finally {
      setBusy(false)
    }
  }
  const send = () => run(async () => {
    const got = await api.loginCode(phone)
    setCode('')
    setDead(false)
    setSent({ phone: got.phone, again: Date.now() + got.wait * 1000 })
  })
  const enter = () => run(async () => {
    const got = await api.login(sent!.phone, code)
    account.enter(got.token, got.profile)
  })
  const submit = (work: () => Promise<void>) => (e: FormEvent) => { e.preventDefault(); void work() }
  const back = () => { setSent(null); setUnknown(false); setError(''); setCode('') }

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex h-14 items-center justify-between border-b border-line px-4 lg:h-[72px] lg:px-6">
        <h2 className="text-xl font-extrabold text-brand lg:text-[22px]">{sent ? 'Nhập mã xác thực' : 'Đăng nhập'}</h2>
        <button type="button" aria-label="Đóng" onClick={account.close} className="flex text-brand"><Icon name="close" /></button>
      </div>
      {!sent ? (
        <form noValidate onSubmit={submit(send)} className="fade-in flex flex-col gap-5 px-4 py-6 lg:px-6 lg:py-8">
          <p className="text-[15px]">Quý phụ huynh nhập số điện thoại đã đăng ký với trường để điền sẵn thông tin và chọn đúng con.</p>
          <TextField ref={input} data-focus label="Số điện thoại" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={phone} invalid={unknown} error={unknown ? undefined : error} onChange={(e) => { setPhone(e.target.value); setError(''); setUnknown(false) }} />
          {unknown ? (
            <>
              <div role="alert" className="flex flex-col gap-1 bg-peach p-4 text-[15px]"><b>Số này chưa có trong hồ sơ của trường</b><p>Quý phụ huynh thử số khác, hoặc mua không cần đăng nhập và tự nhập tên học sinh.</p></div>
              <Button look="block" className="w-full" onClick={() => { setPhone(''); back(); input.current?.focus() }}>Thử số khác</Button>
              <Button look="block-outline" className="w-full" onClick={account.close}>Mua không cần đăng nhập</Button>
            </>
          ) : <Button type="submit" look="block" className="w-full" disabled={busy}>{busy ? 'Đang gửi mã…' : 'Nhận mã xác thực'}</Button>}
        </form>
      ) : (
        <form noValidate onSubmit={submit(enter)} className="fade-in flex flex-col gap-5 px-4 py-6 lg:px-6 lg:py-8">
          <div className="flex flex-col gap-1"><p className="text-[15px]">Mã 6 số đã gửi tới {phoneText(sent.phone)}.</p><button type="button" onClick={back} className={LINK}>Đổi số điện thoại</button></div>
          <div className="flex flex-col gap-2">
            {/* Một ô nhập thật nằm trên sáu ô vẽ: dán cả mã, điền mã từ tin nhắn và xoá lùi đều chạy như ô thường. */}
            <div className="group relative grid grid-cols-6 gap-2 lg:gap-3">
              {Array.from({ length: CODE }, (_, i) => (
                <span key={i} aria-hidden className={clsx('grid h-14 place-items-center border text-[22px] font-bold lg:h-[62px]', error ? 'border-danger' : i === Math.min(code.length, CODE - 1) ? 'border-line group-focus-within:border-brand group-focus-within:outline-1 group-focus-within:outline-brand' : 'border-line')}>{code[i]}</span>
              ))}
              <input ref={input} aria-label="Mã xác thực" aria-invalid={!!error} aria-describedby={error ? 'ma-loi' : undefined} inputMode="numeric" autoComplete="one-time-code" value={code} disabled={dead}
                onChange={(e) => { setCode(e.target.value.replace(/\D/g, '').slice(0, CODE)); setError('') }} className="absolute inset-0 size-full cursor-text text-base text-transparent opacity-0" />
            </div>
            {error && <p id="ma-loi" role="alert" className="text-[13px] text-danger">{error}</p>}
          </div>
          <Button type="submit" look="block" className="w-full" disabled={busy || code.length < CODE}>{busy ? 'Đang kiểm tra…' : 'Đăng nhập'}</Button>
          <Again at={sent.again} onSend={send} busy={busy} />
        </form>
      )}
    </div>
  )
}

function Again({ at, onSend, busy }: { at: number; onSend: () => void; busy: boolean }) {
  const [now, setNow] = useState(Date.now)
  const left = Math.ceil((at - now) / 1000)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [])
  return left > 0 ? <p className="text-sm text-muted tabular-nums">Gửi lại mã sau {left} giây</p> : <button type="button" disabled={busy} onClick={onSend} className={LINK}>Gửi lại mã</button>
}
