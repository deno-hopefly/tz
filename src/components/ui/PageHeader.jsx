import { Link } from "react-router-dom"
import { ChevronRight } from "lucide-react"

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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="text-body text-secondary">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-inline">{actions}</div>}
      </div>
    </div>
  )
}
