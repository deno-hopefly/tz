import { cn } from "@/utils/cn"

/**
 * Underline tabs - status tabs on list pages, section tabs on detail pages.
 * items: [{ value, label, count? }]
 */
export default function Tabs({ items, value, onChange, className }) {
  return (
    <div className={cn("no-scrollbar flex gap-6 overflow-x-auto overflow-y-hidden border-b border-line px-card", className)} role="tablist">
      {items.map((t) => {
        const active = t.value === value
        return (
          <button
            key={t.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.value)}
            className={cn(
              "relative flex h-12 shrink-0 items-center gap-2 text-body transition-colors",
              active ? "font-medium text-ink" : "text-muted hover:text-ink",
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span
                className={cn(
                  "flex h-5 min-w-5 items-center justify-center rounded-pill px-1.5 text-caption font-medium tabular",
                  active ? "bg-primary text-on-primary" : "bg-subtle text-secondary",
                )}
              >
                {t.count}
              </span>
            )}
            {active && <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-pill bg-brand" />}
          </button>
        )
      })}
    </div>
  )
}
