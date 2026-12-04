import { useEffect } from "react"
import { createPortal } from "react-dom"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { cn } from "@/utils/cn"
import { useEscapeStack } from "@/hooks/useEscapeStack"
import Avatar from "./Avatar"

const SIZES = {
  sm: "max-w-md",   // confirm, small forms
  md: "max-w-xl",   // forms
  lg: "max-w-3xl",  // view details
  xl: "max-w-5xl",  // documents (KYC) / large tables
}

const navBtn =
  "flex size-control-sm items-center justify-center rounded-pill border border-line-strong bg-surface text-ink transition-colors hover:bg-subtle disabled:pointer-events-none disabled:opacity-40"

/**
 * The ONLY modal in the panel. View details, forms, confirms - all use this.
 * One header for every modal:
 *
 *   [avatar | icon]  Title  [badges]                      [2 of 22  ‹ ›]  ×
 *                    subtitle (id · user · date)
 *
 *   open / onClose
 *   title, subtitle            header text (title may be a node, e.g. an amount)
 *   avatar                     person name -> initials avatar on the left
 *   icon                       lucide icon on the left (when there is no person)
 *   badges                     status / risk badges next to the title
 *   nav                        { index, total, onPrev, onNext } -> "2 of 22 ‹ ›" for review queues
 *   header                     fully custom header (avoid - use the props above)
 *   size                       sm | md | lg | xl
 *   footer                     buttons, right aligned (put a danger/left item in `footerStart`)
 *   flush                      body without padding
 */
export default function Modal({
  open, onClose, title, subtitle, icon: Icon, avatar, badges, nav, header,
  size = "md", footer, footerStart, flush, children,
}) {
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
          "animate-pop relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-card border border-line bg-surface shadow-float sm:rounded-card",
          SIZES[size],
        )}
      >
        <div className="flex min-h-18 shrink-0 items-center gap-3 border-b border-line px-card py-3.5">
          {header || (
            <>
              {avatar ? (
                <Avatar name={avatar} size="md" />
              ) : (
                Icon && (
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle text-ink">
                    <Icon className="size-5" strokeWidth={1.75} />
                  </span>
                )
              )}
              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                  <h2 className="truncate tabular">{title}</h2>
                  {badges}
                </div>
                {subtitle && <p className="truncate text-caption text-muted">{subtitle}</p>}
              </div>
              {nav && nav.total > 1 && (
                <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
                  <span className="mr-1 text-caption text-muted tabular">{nav.index + 1} of {nav.total}</span>
                  <button type="button" className={navBtn} disabled={!nav.onPrev} onClick={nav.onPrev} aria-label="Previous"><ChevronLeft className="size-4" /></button>
                  <button type="button" className={navBtn} disabled={!nav.onNext} onClick={nav.onNext} aria-label="Next"><ChevronRight className="size-4" /></button>
                </div>
              )}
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

        <div className={cn("modal-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain", !flush && "p-card")}>{children}</div>

        {(footer || footerStart) && (
          <div className="flex shrink-0 flex-wrap items-center gap-inline border-t border-line bg-surface px-card py-3.5">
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

/**
 * Key numbers at the top of a view modal (amount / fee / receives, balance / txns ...).
 * items: [{ label, value, tone?: "success" | "danger" | "warning", hint? }]
 */
const STAT_TONES = { success: "text-success-text", danger: "text-danger-text", warning: "text-warning-text" }
export function ModalStats({ items, className }) {
  return (
    <div
      className={cn(
        "grid overflow-hidden rounded-sm border border-line",
        items.length >= 4 ? "grid-cols-2 sm:grid-cols-4" : items.length === 3 ? "grid-cols-3" : "grid-cols-2",
        className,
      )}
    >
      {items.map((s) => (
        <div key={s.label} className="-mt-px -ml-px flex min-w-0 flex-col gap-1 border-t border-l border-line px-4 py-3">
          <span className="truncate text-caption text-muted">{s.label}</span>
          <span className={cn("truncate text-h3 tabular", STAT_TONES[s.tone])}>{s.value}</span>
          {s.hint && <span className="truncate text-caption text-muted">{s.hint}</span>}
        </div>
      ))}
    </div>
  )
}
