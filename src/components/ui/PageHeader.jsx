import { Link } from "react-router-dom"
import { ChevronRight } from "lucide-react"

/**
 * Page title row. Mobile: title on the left, actions in the right corner on the same line,
 * subtitle full width below. Desktop: title + subtitle left, actions right.
 */
// mobile: header buttons with an icon show only the icon - keep their text as tooltip / screen-reader label
const labelIconButtons = (el) => {
  el?.querySelectorAll("button").forEach((b) => {
    const t = b.textContent.trim()
    if (t && !b.getAttribute("aria-label")) { b.setAttribute("aria-label", t); b.title = t }
  })
}

export default function PageHeader({ title, subtitle, breadcrumb, actions }) {
  return (
    <div className="flex flex-col gap-2">
      {breadcrumb && (
        <nav className="flex items-center gap-1 text-caption text-muted">
          {breadcrumb.map((b, i) => (
            <span key={b.label} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="size-3" />}
              {b.to ? <Link to={b.to} className="hover:text-ink">{b.label}</Link> : <span className="text-secondary">{b.label}</span>}
            </span>
          ))}
        </nav>
      )}
      <div className="flex items-center justify-between gap-x-3 gap-y-3 sm:flex-wrap sm:gap-x-4 sm:items-end">
        <div className="min-w-0">
          <h1 className="min-w-0 truncate">{title}</h1>
          {subtitle && <p className="hidden text-body text-secondary sm:block">{subtitle}</p>}
        </div>
        {actions && <div className="ml-auto flex shrink-0 sm:flex-wrap items-center justify-end gap-2 sm:gap-inline max-sm:[&_button:has(svg)]:size-control max-sm:[&_button:has(svg)]:justify-center max-sm:[&_button:has(svg)]:gap-0 max-sm:[&_button:has(svg)]:px-0 max-sm:[&_button:has(svg)]:text-[0px] max-sm:[&_button:not(:has(svg))]:h-control-sm max-sm:[&_button:not(:has(svg))]:px-3 max-sm:[&_svg]:size-[18px]" ref={labelIconButtons}>{actions}</div>}
      </div>
      {subtitle && <p className="-mt-1 truncate text-body text-secondary sm:hidden" title={typeof subtitle === "string" ? subtitle : undefined}>{subtitle}</p>}
    </div>
  )
}
