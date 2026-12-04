import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { cn } from "@/utils/cn"

const GAP = 8

/**
 * Base for every floating panel (Select, DropdownMenu, DateRangeFilter...).
 * Rendered in a portal with fixed position -> never clipped by tables / cards / modals.
 * Opens below the trigger, flips above when there is no room.
 *
 *   trigger({ open, toggle })   render prop for the button
 *   children | ({ close })      panel content
 *   align   "left" | "right"
 *   matchWidth                  panel at least as wide as the trigger (Select)
 *   width                       Tailwind width class for the panel
 */
export default function Popover({ trigger, children, align = "left", matchWidth, width, className, panelClassName }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState(null)
  const triggerRef = useRef(null)
  const panelRef = useRef(null)
  const close = useCallback(() => setOpen(false), [])

  const place = useCallback(() => {
    const t = triggerRef.current?.getBoundingClientRect()
    const p = panelRef.current?.getBoundingClientRect()
    if (!t) return
    const h = p?.height || 0
    const w = p?.width || 0
    const below = t.bottom + GAP + h <= window.innerHeight - GAP
    let left = align === "right" ? t.right - w : t.left
    left = Math.max(GAP, Math.min(left, window.innerWidth - w - GAP))
    setPos({ top: below ? t.bottom + GAP : Math.max(GAP, t.top - GAP - h), left, minWidth: matchWidth ? t.width : undefined })
  }, [align, matchWidth])

  useLayoutEffect(() => {
    if (open) place()
  }, [open, place])

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (triggerRef.current?.contains(e.target) || panelRef.current?.contains(e.target)) return
      close()
    }
    const onKey = (e) => e.key === "Escape" && close()
    const onScroll = (e) => !panelRef.current?.contains(e.target) && close()
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    window.addEventListener("scroll", onScroll, true)
    window.addEventListener("resize", close)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
      window.removeEventListener("scroll", onScroll, true)
      window.removeEventListener("resize", close)
    }
  }, [open, close])

  return (
    <div ref={triggerRef} className={cn("relative inline-flex", className)}>
      {trigger({ open, toggle: () => setOpen((v) => !v), close })}
      {open &&
        createPortal(
          <div
            ref={panelRef}
            onClick={(e) => e.stopPropagation()}
            style={{ position: "fixed", top: pos?.top ?? -9999, left: pos?.left ?? -9999, minWidth: pos?.minWidth }}
            className={cn(
              "z-75 rounded-card border border-line bg-surface p-1.5 shadow-float",
              !pos && "invisible",
              width,
              panelClassName,
            )}
          >
            {typeof children === "function" ? children({ close }) : children}
          </div>,
          document.body,
        )}
    </div>
  )
}

/** One row style for all menus / options. */
export function PopoverItem({ icon: Icon, selected, danger, children, right, className, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        "flex h-control w-full items-center gap-3 rounded-sm px-3 text-left text-body whitespace-nowrap transition-colors",
        danger ? "text-danger-text hover:bg-danger-bg" : "hover:bg-subtle",
        selected && "bg-subtle font-medium",
        className,
      )}
      {...props}
    >
      {Icon && <Icon className={cn("size-4", !danger && "text-muted")} strokeWidth={1.75} />}
      <span className="flex-1">{children}</span>
      {right}
    </button>
  )
}

export function PopoverDivider() {
  return <div className="my-1.5 h-px bg-line" />
}

export function PopoverLabel({ children }) {
  return <p className="px-3 pt-1.5 pb-1 text-overline uppercase text-muted">{children}</p>
}
