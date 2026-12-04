import { cn } from "@/utils/cn"

export const PRIORITY_DOT = { High: "bg-danger", Medium: "bg-warning", Low: "bg-success" }

export const timeOf = (iso) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })

/** "10:42" today, "02 Dec" otherwise - for list rows. */
export const shortWhen = (iso) => {
  const d = new Date(iso)
  return d.toDateString() === new Date().toDateString() ? timeOf(iso) : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })
}

export const PriorityDot = ({ priority, className }) => <span className={cn("size-2 shrink-0 rounded-pill", PRIORITY_DOT[priority], className)} />

/** Low / Medium / High pills (the selected one gets an outline). */
export function PriorityPicker({ value, onChange, disabled }) {
  return (
    <div className="flex flex-wrap gap-2">
      {["Low", "Medium", "High"].map((p) => (
        <button
          key={p}
          type="button"
          disabled={disabled}
          onClick={() => onChange(p)}
          className={cn(
            "flex h-control-sm items-center gap-2 rounded-sm border px-3 text-body transition-colors disabled:opacity-50",
            value === p ? "border-ink font-medium text-ink" : "border-line text-secondary hover:border-line-strong",
          )}
        >
          <PriorityDot priority={p} /> {p}
        </button>
      ))}
    </div>
  )
}
