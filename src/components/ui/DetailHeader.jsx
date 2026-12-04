import { cn } from "@/utils/cn"

/**
 * Top block of every detail page (User, Card, Withdrawal, Ticket...).
 *
 *   leading   avatar / icon
 *   title     name
 *   badges    StatusBadge nodes
 *   meta      array of nodes, shown "a · b · c"
 *   actions   buttons (right)
 *   children  optional bottom area (e.g. <Tabs/>) - sits flush at the bottom edge
 */
export default function DetailHeader({ leading, title, badges, meta, actions, children, className }) {
  return (
    <section className={cn("rounded-card border border-line bg-surface", className)}>
      <div className="flex flex-col gap-4 p-card lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          {leading}
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate">{title}</h1>
              {badges}
            </div>
            {meta?.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-body text-secondary">
                {meta.filter(Boolean).map((m, i) => (
                  <span key={i} className="flex items-center gap-2">
                    {i > 0 && <span className="text-line-strong">·</span>}
                    {m}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-inline">{actions}</div>}
      </div>
      {children}
    </section>
  )
}
