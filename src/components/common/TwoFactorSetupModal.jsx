import { useEffect, useMemo, useRef, useState } from "react"
import { QRCodeSVG } from "qrcode.react"
import { Check, Copy, Download, ShieldCheck } from "lucide-react"
import Modal from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import { toast } from "@/store/toast.store"
import { cn } from "@/utils/cn"

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
const randomSecret = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => B32[b % 32]).join("")
const randomBackupCodes = () =>
  Array.from({ length: 8 }, () => {
    const n = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => (b % 36).toString(36)).join("")
    const m = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => (b % 36).toString(36)).join("")
    return `${n}-${m}`.toUpperCase()
  })

const STEPS = ["Scan QR code", "Verify code", "Backup codes"]

/** 6 boxes, one digit each. Paste of the full code works. */
export function CodeInput({ value, onChange, error }) {
  // value is always a gap-free string of digits ("", "8", "84" …): box i shows value[i]
  const refs = useRef([])
  // latest value even between fast keystrokes (before React re-renders)
  const cur = useRef(value)
  cur.current = value
  const update = (v) => { cur.current = v; onChange(v) }
  const focus = (i) => {
    const el = refs.current[Math.max(0, Math.min(i, 5))]
    el?.focus()
    requestAnimationFrame(() => el?.select())
  }

  // fills from index i (never leaves a gap), used by typing and paste
  const fill = (i, digits) => {
    const v = cur.current
    const start = Math.min(i, v.length)
    const next = (v.slice(0, start) + digits + v.slice(start + digits.length)).slice(0, 6)
    update(next)
    focus(start + digits.length)
  }

  const onInput = (i, e) => {
    // the box may already hold a digit: take only what was just typed
    const typed = (e.nativeEvent.data ?? e.target.value).replace(/\D/g, "")
    if (!typed) return
    fill(i, typed.slice(-1))
  }

  const onPaste = (i, e) => {
    e.preventDefault()
    const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)
    if (digits) fill(digits.length === 6 ? 0 : i, digits)
  }

  const onKey = (i, e) => {
    const v = cur.current
    if (/^\d$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // handle typing here so retyping the same digit still moves forward
      e.preventDefault()
      fill(i, e.key)
    } else if (e.key === "Backspace") {
      e.preventDefault()
      if (v[i]) {
        update(v.slice(0, i) + v.slice(i + 1))
        focus(i)
      } else if (i > 0) {
        update(v.slice(0, i - 1) + v.slice(i))
        focus(i - 1)
      }
    } else if (e.key === "Delete") {
      e.preventDefault()
      update(v.slice(0, i) + v.slice(i + 1))
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      focus(i - 1)
    } else if (e.key === "ArrowRight") {
      e.preventDefault()
      focus(Math.min(i + 1, v.length))
    }
  }

  return (
    <div className="flex justify-center gap-2">
      {Array.from({ length: 6 }, (_, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Digit ${i + 1}`}
          value={value[i] || ""}
          autoFocus={i === 0}
          onChange={(e) => onInput(i, e)}
          onPaste={(e) => onPaste(i, e)}
          onKeyDown={(e) => onKey(i, e)}
          onFocus={(e) => (i > cur.current.length ? focus(cur.current.length) : e.target.select())}
          className={cn(
            "size-12 rounded-sm border bg-surface text-center text-h3 tabular outline-none transition-colors focus:border-ink",
            error ? "border-danger" : "border-line-strong",
          )}
        />
      ))}
    </div>
  )
}

export default function TwoFactorSetupModal({ open, onClose, onEnabled, account = "admin" }) {
  const [step, setStep] = useState(0)
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const secret = useMemo(() => (open ? randomSecret() : ""), [open])
  const backupCodes = useMemo(() => (open ? randomBackupCodes() : []), [open])
  const uri = `otpauth://totp/TizoPay%20Admin:${encodeURIComponent(account)}?secret=${secret}&issuer=TizoPay%20Admin&digits=6&period=30`

  useEffect(() => {
    if (open) { setStep(0); setCode(""); setError(""); setCopied(false); setLoading(false) }
  }, [open])

  const copy = async (text, msg) => {
    try { await navigator.clipboard.writeText(text) } catch { /* ignore */ }
    toast.success(msg)
  }

  const verify = () => {
    if (code.length !== 6) return setError("Enter the 6-digit code from your app")
    setLoading(true)
    // TODO: verify the TOTP code on the backend. Mock: any 6 digits pass.
    setTimeout(() => { setLoading(false); setStep(2) }, 600)
  }

  const downloadCodes = () => {
    const blob = new Blob([`TizoPay Admin - backup codes\n${account}\n\n${backupCodes.join("\n")}\n`], { type: "text/plain" })
    const a = document.createElement("a")
    a.href = URL.createObjectURL(blob)
    a.download = "tizopay-backup-codes.txt"
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const finish = () => {
    onEnabled()
    toast.success("2-step verification turned on")
    onClose()
  }

  const footer =
    step === 0 ? (
      <>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={() => setStep(1)}>Next</Button>
      </>
    ) : step === 1 ? (
      <>
        <Button variant="secondary" onClick={() => { setStep(0); setError("") }}>Back</Button>
        <Button loading={loading} onClick={verify}>Verify & continue</Button>
      </>
    ) : (
      <Button onClick={finish}>I've saved my codes</Button>
    )

  return (
    <Modal
      open={open}
      onClose={step === 2 ? finish : onClose}
      size="sm"
      icon={ShieldCheck}
      title="Set up authenticator app"
      subtitle={`Step ${step + 1} of 3 · ${STEPS[step]}`}
      footer={footer}
    >
      {/* progress */}
      <div className="mb-5 flex gap-1.5">
        {STEPS.map((s, i) => (
          <span key={s} className={cn("h-1 flex-1 rounded-pill transition-colors", i <= step ? "bg-brand" : "bg-subtle")} />
        ))}
      </div>

      {step === 0 && (
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-body text-secondary">
            Scan this QR code with <span className="font-medium text-ink">Google Authenticator</span>, Microsoft Authenticator or any TOTP app.
          </p>
          <div className="rounded-card border border-line bg-white p-3">
            <QRCodeSVG value={uri} size={176} level="M" />
          </div>
          <div className="flex w-full flex-col gap-label text-left">
            <span className="text-caption text-muted">Can't scan? Enter this key manually</span>
            <div className="flex h-control items-center gap-2 rounded-sm border border-line bg-subtle pr-1 pl-3">
              <code className="flex-1 truncate font-mono text-body tracking-wider">{secret.match(/.{1,4}/g)?.join(" ")}</code>
              <Button
                size="sm"
                variant="ghost"
                icon={copied ? Check : Copy}
                onClick={() => { copy(secret, "Key copied"); setCopied(true) }}
              >
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="flex flex-col gap-4 text-center">
          <p className="text-body text-secondary">Enter the 6-digit code shown in your authenticator app.</p>
          <CodeInput value={code} onChange={(v) => { setCode(v); setError("") }} error={error} />
          {error && <p className="text-caption text-danger-text">{error}</p>}
          <p className="text-caption text-muted">The code changes every 30 seconds.</p>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 rounded-sm bg-success-bg px-3 py-2.5 text-body text-success-text">
            <Check className="size-4 shrink-0" /> Authenticator app verified
          </div>
          <p className="text-body text-secondary">
            Save these backup codes somewhere safe. Each code works once if you lose access to your phone.
          </p>
          <div className="grid grid-cols-2 gap-2 rounded-sm border border-line bg-subtle p-4">
            {backupCodes.map((c) => (
              <code key={c} className="text-center font-mono text-body tabular">{c}</code>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" icon={Copy} onClick={() => copy(backupCodes.join("\n"), "Backup codes copied")}>Copy</Button>
            <Button variant="secondary" icon={Download} onClick={downloadCodes}>Download</Button>
          </div>
        </div>
      )}
    </Modal>
  )
}
