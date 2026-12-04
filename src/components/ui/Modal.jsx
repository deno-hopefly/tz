import { Children, Fragment, isValidElement, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import {
  Activity, ArrowRightLeft, BadgeCheck, Building2, ChevronDown, ChevronLeft, ChevronRight, CreditCard, FileText, Files, FlaskConical, GitCompare,
  History, KeyRound, Landmark, Link2, MessageSquare, MoreHorizontal, Receipt, ScanText, ShieldAlert, ShieldCheck, ShoppingBag, User, Wallet, X,
} from "lucide-react"
import { useIsMobile } from "@/hooks/useMediaQuery"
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
  const sheet = useRef(null)
  const mobile = useIsMobile()
  const [more, setMore] = useState(false)
  // mobile, 4+ footer buttons: keep the main (last) one, the rest go behind a "More actions" toggle
  const kids = isValidElement(footer) && footer.type === Fragment ? Children.toArray(footer.props.children).filter(Boolean) : null
  const collapse = mobile && kids && kids.length >= 4
  // mobile, only one footer button: footerStart (e.g. "View user") sits beside it instead of on its own row
  const single = mobile && !!footer && !!footerStart && (kids ? kids.length === 1 : true)
  const footerNode = collapse ? (
    <>
      <button type="button" onClick={() => setMore((v) => !v)} aria-expanded={more}
        className="inline-flex h-control items-center gap-2 rounded-pill border border-line-strong bg-surface text-body-strong text-ink">
        {more ? <ChevronDown className="size-4" /> : <MoreHorizontal className="size-4" />} {more ? "Less" : "More actions"}
      </button>
      {kids[kids.length - 1]}
    </>
  ) : footer
  const drag = useRef(null)

  // mobile: drag the sheet down (from the handle / header, or the body when it is scrolled to the top) to close it
  const onTouchStart = (e) => {
    if (window.innerWidth >= 640) return
    const body = e.target.closest(".modal-scroll")
    if (body && body.scrollTop > 0) return
    drag.current = { y: e.touches[0].clientY, dy: 0, body: !!body }
  }
  const onTouchMove = (e) => {
    const d = drag.current
    if (!d || !sheet.current) return
    const dy = e.touches[0].clientY - d.y
    if (d.body && dy < 0 && !d.dy) { drag.current = null; return } // scrolling up the content
    d.dy = Math.max(0, dy)
    sheet.current.style.transition = "none"
    sheet.current.style.transform = `translateY(${d.dy}px)`
  }
  const onTouchEnd = () => {
    const d = drag.current
    drag.current = null
    const el = sheet.current
    if (!d || !el) return
    el.style.transition = "transform 200ms ease-out"
    if (d.dy > Math.min(140, el.offsetHeight * 0.25)) {
      el.style.transform = "translateY(100%)"
      setTimeout(onClose, 180)
    } else el.style.transform = ""
  }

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
        ref={sheet}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
        className={cn(
          // mobile: bottom sheet (slides up, rounded top, grab handle) - desktop: centred dialog
          "animate-sheet relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[20px] border-x-0 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-float sm:animate-pop sm:rounded-card sm:border sm:pb-0",
          SIZES[size],
        )}
      >
        <span aria-hidden="true" className="mx-auto mt-2.5 h-1 w-9 shrink-0 rounded-pill bg-line-strong sm:hidden" />
        <div className="flex shrink-0 items-start gap-3 border-b border-line px-4 pt-3 pb-4 sm:min-h-18 sm:items-center sm:px-card sm:py-3.5">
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
                <div className="flex min-w-0 items-center gap-x-2">
                  <h2 className="max-w-full truncate tabular">{title}</h2>
                  {badges && <span className="hidden shrink-0 items-center gap-2 sm:flex">{badges}</span>}
                </div>
                {subtitle && <p className="mt-0.5 truncate text-caption text-muted sm:mt-0">{subtitle}</p>}
                {/* mobile: badges on their own line under the title */}
                {badges && <div className="mt-2 flex flex-wrap items-center gap-1.5 sm:hidden">{badges}</div>}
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
            className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-subtle text-secondary transition-colors hover:text-ink sm:-mr-2 sm:size-control-sm sm:bg-transparent sm:text-muted sm:hover:bg-subtle"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className={cn("modal-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain", !flush && "p-4 sm:p-card")}>{children}</div>

        {(footer || footerStart) && (
          // mobile: primary actions as a full-width row, secondary (footerStart) below - desktop: one row
          <div className={cn("flex shrink-0 gap-2 border-t border-line bg-surface px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-inline sm:px-card sm:py-3.5 max-sm:[&_button]:whitespace-nowrap", single ? "flex-row [&>*]:flex-1 [&>*]:basis-0" : "flex-col")}>
            {footerStart && <div className={cn("flex items-center gap-2 sm:order-none sm:gap-inline max-sm:[&>*]:flex-1 max-sm:[&>*]:basis-0 max-sm:[&>*]:justify-center max-sm:[&>*]:px-3", !single && "order-2")}>{footerStart}</div>}
            {collapse && more && <div className="animate-fade flex flex-col gap-2 [&>*]:w-full [&>*]:justify-center">{kids.slice(0, -1)}</div>}
            {footer && <div className="flex items-center gap-2 sm:ml-auto max-sm:[&:has(>*:nth-child(3))_svg]:hidden sm:gap-inline max-sm:[&>*]:flex-1 max-sm:[&>*]:basis-0 max-sm:[&>*]:justify-center max-sm:[&>*]:px-3">{footerNode}</div>}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}

// section title -> icon, so every modal section gets one without each modal passing it (pass `icon` to override)
const SECTION_ICONS = [
  [/timeline|history/i, History], [/^order$|request/i, ShoppingBag], [/payment|settlement|ledger/i, Wallet], [/source/i, ArrowRightLeft],
  [/extracted/i, ScanText], [/details/i, FileText], [/report|message/i, MessageSquare], [/snapshot|^user$|personal/i, User],
  [/account & security/i, ShieldCheck], [/risk/i, ShieldAlert], [/related activity/i, Activity], [/matching/i, Link2],
  [/document/i, Files], [/destination/i, Landmark], [/credential/i, KeyRound], [/change/i, GitCompare], [/^card$/i, CreditCard],
  [/business|kyb/i, Building2], [/approval/i, BadgeCheck], [/environment/i, FlaskConical], [/transaction/i, Receipt],
]

/** Titled block inside a modal / drawer / detail page. */
export function ModalSection({ title, icon, action, children, className }) {
  const Icon = icon || (typeof title === "string" && SECTION_ICONS.find(([re]) => re.test(title))?.[1])
  return (
    <section className={cn("flex flex-col gap-3", className)}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3">
          <h3 className="flex items-center gap-2">
            {Icon && <span className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-subtle text-secondary"><Icon className="size-4" strokeWidth={1.75} /></span>}
            {title}
          </h3>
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
        <div key={s.label} className="-mt-px -ml-px flex min-w-0 flex-col gap-1 border-t border-l border-line px-3 py-2.5 sm:px-4 sm:py-3">
          <span className="text-caption text-muted sm:truncate">{s.label}</span>
          <span className={cn("truncate text-body-strong tabular sm:text-h3", STAT_TONES[s.tone])}>{s.value}</span>
          {s.hint && <span className="truncate text-caption text-muted">{s.hint}</span>}
        </div>
      ))}
    </div>
  )
}
