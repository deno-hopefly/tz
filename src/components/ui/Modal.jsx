import { useEffect } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import { cn } from "@/utils/cn"
import { useEscapeStack } from "@/hooks/useEscapeStack"

const SIZES = {
  sm: "max-w-md",   // confirm, small forms
  md: "max-w-xl",   // forms
  lg: "max-w-3xl",  // view details
  xl: "max-w-5xl",  // documents (KYC) / large tables
}

/**
 * The ONLY modal in the panel. View details, forms, confirms - all use this.
 *
 *   open / onClose
 *   title, subtitle, icon      standard header (or pass `header` for a custom one)
 *   size                       sm | md | lg | xl
 *   footer                     buttons, right aligned (put a danger/left item in `footerStart`)
 *   flush                      body without padding
 */
export default function Modal({ open, onClose, title, subtitle, icon: Icon, header, size = "md", footer, footerStart, flush, children }) {
  useEscapeStack(open, onClose)

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-page" role="dialog" aria-modal="true">
      <div className="animate-fade absolute inset-0 bg-overlay" onClick={onClose} />
      <div
        className={cn(
          "animate-pop relative flex max-h-[92dvh] w-full flex-col rounded-t-card border border-line bg-surface shadow-float sm:rounded-card",
          SIZES[size],
        )}
      >
        <div className="flex shrink-0 items-start gap-3 border-b border-line px-card py-4">
          {header || (
            <>
              {Icon && (
                <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle text-ink">
                  <Icon className="size-5" strokeWidth={1.75} />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="truncate">{title}</h2>
                {subtitle && <p className="text-caption text-muted">{subtitle}</p>}
              </div>
            </>
          )}
          <button
            onClick={onClose}
            className="-mr-2 flex size-control-sm shrink-0 items-center justify-center rounded-pill text-muted transition-colors hover:bg-subtle hover:text-ink"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className={cn("flex-1 overflow-y-auto", !flush && "p-card")}>{children}</div>

        {(footer || footerStart) && (
          <div className="flex shrink-0 flex-wrap items-center gap-inline border-t border-line px-card py-4">
            {footerStart}
            <div className="ml-auto flex items-center gap-inline">{footer}</div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}

/** Titled block inside a modal / drawer / detail page. */
export function ModalSection({ title, action, children, className }) {
  return (
    <section className={cn("flex flex-col gap-3", className)}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3">
          <h3>{title}</h3>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
