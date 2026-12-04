import { cn } from "@/utils/cn"

/**
 * Underline tabs - status tabs on list pages, section tabs on detail pages.
 * items: [{ value, label, count? }]
 */
export default function Tabs({ items, value, onChange, className }) {
  // mobile, 2-3 tabs: segmented control (pill switch) instead of underline tabs
  const seg = items.length <= 3
  return (
    <div className={cn("no-scrollbar flex gap-6 overflow-x-auto overflow-y-hidden border-b border-line px-card", seg && "max-md:mb-3 max-md:gap-1 max-md:rounded-pill max-md:border max-md:bg-surface max-md:p-1", className)} role="tablist">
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
              seg && "max-md:h-10 max-md:flex-1 max-md:justify-center max-md:rounded-pill",
              seg && items.length > 2 && "max-md:px-2 max-md:text-caption",
              seg && "max-md:whitespace-nowrap",
              seg && items.length === 2 && String(t.label).length > 14 && "max-md:text-caption",
              seg && active && "max-md:bg-brand max-md:text-white",
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span
                className={cn(
                  "flex h-5 min-w-5 items-center justify-center rounded-pill px-1.5 text-caption font-medium tabular",
                  active ? "bg-primary text-on-primary" : "bg-subtle text-secondary",
                  seg && active && "max-md:bg-white/25 max-md:text-white",
                  seg && items.length > 2 && "max-md:hidden", // 3 tabs: no room for counts on a phone
                )}
              >
                {t.count}
              </span>
            )}
            {active && <span className={cn("absolute inset-x-0 bottom-0 h-0.5 rounded-pill bg-brand", seg && "max-md:hidden")} />}
          </button>
        )
      })}
    </div>
  )
}
