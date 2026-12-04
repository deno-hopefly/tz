import { createPortal } from "react-dom"
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react"
import { useToastStore } from "@/store/toast.store"
import { cn } from "@/utils/cn"

const TONES = {
  success: [CheckCircle2, "text-success-text"],
  danger: [XCircle, "text-danger-text"],
  info: [Info, "text-info-text"],
  warning: [AlertTriangle, "text-warning-text"],
}

/** Mounted once in AdminLayout. Use `toast.success(...)` anywhere. */
export default function Toaster() {
  const { toasts, dismiss } = useToastStore()
  return createPortal(
    <div className="pointer-events-none fixed top-4 right-4 z-80 flex w-full max-w-sm flex-col gap-2">
      {toasts.map((t) => {
        const [Icon, color] = TONES[t.tone] || TONES.info
        return (
          <div key={t.id} className="animate-pop pointer-events-auto flex items-start gap-3 rounded-card border border-line bg-surface p-4 shadow-float">
            <Icon className={cn("mt-0.5 size-5 shrink-0", color)} strokeWidth={1.75} />
            <div className="min-w-0 flex-1">
              <p className="text-body-strong">{t.title}</p>
              {t.text && <p className="text-caption text-muted">{t.text}</p>}
            </div>
            <button onClick={() => dismiss(t.id)} className="text-muted hover:text-ink">
              <X className="size-4" />
            </button>
          </div>
        )
      })}
    </div>,
    document.body,
  )
}
