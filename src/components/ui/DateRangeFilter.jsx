import { useState } from "react"
import { CalendarDays, ChevronDown, X } from "lucide-react"
import Popover, { PopoverLabel } from "./Popover"
import Button from "./Button"
import Input from "./Input"
import { cn } from "@/utils/cn"

const DAY = 86400000
const iso = (d) => new Date(d).toISOString().slice(0, 10)
const startOfMonth = () => { const d = new Date(); return iso(new Date(d.getFullYear(), d.getMonth(), 1)) }

export const DATE_PRESETS = [
  { value: "today", label: "Today", range: () => [iso(Date.now()), iso(Date.now())] },
  { value: "7d", label: "Last 7 days", range: () => [iso(Date.now() - 6 * DAY), iso(Date.now())] },
  { value: "30d", label: "Last 30 days", range: () => [iso(Date.now() - 29 * DAY), iso(Date.now())] },
  { value: "90d", label: "Last 90 days", range: () => [iso(Date.now() - 89 * DAY), iso(Date.now())] },
  { value: "month", label: "This month", range: () => [startOfMonth(), iso(Date.now())] },
  { value: "year", label: "This year", range: () => [`${new Date().getFullYear()}-01-01`, iso(Date.now())] },
]

const fmt = (s) => new Date(s).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })

/** Value shape: { preset?, from: "YYYY-MM-DD", to: "YYYY-MM-DD" } | null */
export function inDateRange(date, range) {
  if (!range) return true
  const d = iso(date)
  return (!range.from || d >= range.from) && (!range.to || d <= range.to)
}

/**
 * Compact date filter: a button that opens a small popover with presets + custom range.
 */
export default function DateRangeFilter({ value, onChange, label = "Date", align = "left" }) {
  const [draft, setDraft] = useState(value || { from: "", to: "" })

  const triggerLabel = !value
    ? label
    : value.preset
      ? DATE_PRESETS.find((p) => p.value === value.preset)?.label
      : `${value.from ? fmt(value.from) : "…"} – ${value.to ? fmt(value.to) : "…"}`

  return (
    <Popover
      align={align}
      width="w-80"
      panelClassName="p-0"
      trigger={({ open, toggle }) => (
        <button
          type="button"
          onClick={() => { setDraft(value || { from: "", to: "" }); toggle() }}
          className={cn(
            "flex h-control items-center gap-inline rounded-sm border bg-surface px-3 text-body whitespace-nowrap transition-colors",
            open ? "border-ink" : "border-line-strong hover:border-muted",
            value && "text-ink",
          )}
        >
          <CalendarDays className="size-4 text-muted" strokeWidth={1.75} />
          <span className={value ? "text-ink" : "text-secondary"}>{triggerLabel}</span>
          {value ? (
            <span
              role="button"
              title="Clear"
              onClick={(e) => { e.stopPropagation(); onChange(null) }}
              className="-mr-1 flex size-5 items-center justify-center rounded-pill text-muted hover:bg-subtle hover:text-ink"
            >
              <X className="size-3.5" />
            </span>
          ) : (
            <ChevronDown className={cn("size-4 text-muted transition-transform", open && "rotate-180")} />
          )}
        </button>
      )}
    >
      {({ close }) => (
        <div className="flex flex-col">
          <div className="p-1.5">
            <PopoverLabel>Quick select</PopoverLabel>
            <div className="grid grid-cols-2 gap-1">
              {DATE_PRESETS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => {
                    const [from, to] = p.range()
                    onChange({ preset: p.value, from, to })
                    close()
                  }}
                  className={cn(
                    "flex h-control-sm items-center rounded-sm px-3 text-left text-body transition-colors",
                    value?.preset === p.value ? "bg-primary text-on-primary" : "hover:bg-subtle",
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-line p-3">
            <p className="text-overline uppercase text-muted">Custom range</p>
            <div className="grid grid-cols-2 gap-2">
              <Input type="date" label="From" value={draft.from} max={draft.to || undefined}
                onChange={(e) => setDraft((d) => ({ ...d, from: e.target.value }))} />
              <Input type="date" label="To" value={draft.to} min={draft.from || undefined}
                onChange={(e) => setDraft((d) => ({ ...d, to: e.target.value }))} />
            </div>
          </div>

          <div className="flex items-center justify-end gap-inline border-t border-line p-3">
            <Button variant="ghost" size="sm" onClick={() => { onChange(null); close() }}>Clear</Button>
            <Button size="sm" disabled={!draft.from && !draft.to}
              onClick={() => { onChange({ from: draft.from, to: draft.to }); close() }}>
              Apply
            </Button>
          </div>
        </div>
      )}
    </Popover>
  )
}
