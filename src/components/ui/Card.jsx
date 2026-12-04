import { cn } from "@/utils/cn"

/**
 * The ONLY container for page content. Every section on every page is a Card.
 *  - title / subtitle / action  -> standard header (h2 + caption + right slot)
 *  - flush                       -> body without padding (tables, lists that touch the edges)
 *  - footer                      -> bottom bar with top border (pagination, form buttons)
 */
export default function Card({ title, subtitle, action, flush, footer, className, bodyClassName, children }) {
  const hasHeader = title || action
  return (
    <section className={cn("ui-card flex min-w-0 flex-col rounded-card border border-line bg-surface", className)}>
      {hasHeader && (
        <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 px-card pt-card">
          <div className="min-w-0">
            {title && <h2 className="truncate">{title}</h2>}
            {subtitle && <p className="text-caption text-muted">{subtitle}</p>}
          </div>
          {action && <div className="flex shrink-0 flex-wrap items-center gap-inline">{action}</div>}
        </header>
      )}
      <div className={cn("flex-1", flush ? (hasHeader ? "pt-stack" : "") : cn("p-card", hasHeader && "pt-stack"), bodyClassName)}>
        {children}
      </div>
      {footer && <footer className="border-t empty:hidden border-line px-card py-3">{footer}</footer>}
    </section>
  )
}
