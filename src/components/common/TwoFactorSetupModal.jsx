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
function CodeInput({ value, onChange, error }) {
  const refs = useRef([])
  const digits = value.padEnd(6, " ").split("").slice(0, 6)

  const setAt = (i, d) => {
    const next = digits.map((c, j) => (j === i ? d : c)).join("").replace(/\s+$/, "")
    onChange(next.replace(/ /g, ""))
  }
  const onKey = (i, e) => {
    if (e.key === "Backspace" && !digits[i].trim() && i > 0) refs.current[i - 1]?.focus()
    if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus()
    if (e.key === "ArrowRight" && i < 5) refs.current[i + 1]?.focus()
  }
  const onInput = (i, e) => {
    const d = e.target.value.replace(/\D/g, "")
    if (!d) return setAt(i, " ")
    if (d.length > 1) {
      onChange(d.slice(0, 6))
      refs.current[Math.min(d.length, 6) - 1]?.focus()
      return
    }
    setAt(i, d)
    if (i < 5) refs.current[i + 1]?.focus()
  }

  return (
    <div className="flex justify-center gap-2">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={6}
          value={d.trim()}
          autoFocus={i === 0}
          onChange={(e) => onInput(i, e)}
          onKeyDown={(e) => onKey(i, e)}
          onFocus={(e) => e.target.select()}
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
