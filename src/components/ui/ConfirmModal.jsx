import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { AlertTriangle } from "lucide-react"
import Button from "./Button"
import Select from "./Select"
import Textarea from "./Textarea"
import { cn } from "@/utils/cn"
import { useEscapeStack } from "@/hooks/useEscapeStack"

const TONES = {
  danger: { box: "bg-danger-bg text-danger-text", button: "danger", note: "bg-danger-bg text-danger-text" },
  info: { box: "bg-info-bg text-info-text", button: "info", note: "bg-info-bg text-info-text" },
  warning: { box: "bg-warning-bg text-warning-text", button: "primary", note: "bg-warning-bg text-warning-text" },
  success: { box: "bg-success-bg text-success-text", button: "primary", note: "bg-success-bg text-success-text" },
}

/**
 * Confirmation for every status / money changing action.
 *
 *   tone           danger (block, reject) | info (freeze) | warning | success (unblock, approve)
 *   icon, title, description
 *   impact         list of bullet points: what will happen
 *   reasons        options -> reason is REQUIRED (goes to the audit log)
 *   requireNote    note textarea required
 *   hideNote       no note field (simple confirms, e.g. log out)
 *   confirmLabel
 *   onConfirm({ reason, note })  may return a Promise -> button shows loading
 */
export default function ConfirmModal({
  open, onClose, onConfirm, tone = "danger", icon: Icon = AlertTriangle, title, description,
  impact, reasons, requireNote, hideNote, confirmLabel = "Confirm",
}) {
  const [reason, setReason] = useState("")
  const [note, setNote] = useState("")
  const [loading, setLoading] = useState(false)
  const [touched, setTouched] = useState(false)
  const t = TONES[tone]

  // reset only when it opens (not on every parent render)
  useEffect(() => {
    if (open) { setReason(""); setNote(""); setTouched(false); setLoading(false) }
  }, [open])

  useEscapeStack(open, () => !loading && onClose())

  if (!open) return null

  const reasonMissing = reasons && !reason
  const noteMissing = (requireNote || reason === "other") && !note.trim()
  const invalid = reasonMissing || noteMissing

  const submit = async () => {
    setTouched(true)
    if (invalid) return
    setLoading(true)
    try {
      await onConfirm({ reason, note: note.trim() })
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-70 flex items-center justify-center p-page-sm" role="alertdialog" aria-modal="true">
      <div className="animate-fade absolute inset-0 bg-overlay" onClick={onClose} />
      <div className="animate-pop relative flex w-full max-w-md flex-col rounded-card border border-line bg-surface shadow-float">
        <div className="flex flex-col gap-stack p-card">
          <span className={cn("flex size-12 items-center justify-center rounded-pill", t.box)}>
            <Icon className="size-6" strokeWidth={1.75} />
          </span>
          <div className="flex flex-col gap-1">
            <h2>{title}</h2>
            {description && <p className="text-body text-secondary">{description}</p>}
          </div>

          {impact?.length > 0 && (
            <ul className={cn("flex flex-col gap-1.5 rounded-sm px-4 py-3 text-body", t.note)}>
              {impact.map((i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-2 size-1.5 shrink-0 rounded-pill bg-current" />
                  {i}
                </li>
              ))}
            </ul>
          )}

          {reasons && (
            <div className="flex flex-col gap-label">
              <span className="text-body-strong">Reason <span className="text-danger-text">*</span></span>
              <Select value={reason} onChange={setReason} placeholder="Select a reason" options={[...reasons, { value: "other", label: "Other" }]} />
              {touched && reasonMissing && <span className="text-caption text-danger-text">Please select a reason</span>}
            </div>
          )}

          {!hideNote && <Textarea
            label={requireNote || reason === "other" ? "Note *" : "Note (optional)"}
            placeholder="Add details for the audit log…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            error={touched && noteMissing ? "Please add a note" : undefined}
            hint="Visible to admins only. Saved in the audit log."
          />}
        </div>

        <div className="flex items-center justify-end gap-inline border-t border-line px-card py-4">
          <Button variant="secondary" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button variant={t.button} onClick={submit} loading={loading}>{confirmLabel}</Button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
