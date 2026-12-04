import { cn } from "@/utils/cn"
import { formatMoney } from "@/utils/format"
import StatusBadge from "@/components/ui/StatusBadge"

const PRIORITY_TONE = { High: "danger", Medium: "warning", Low: "neutral" }
export const PriorityBadge = ({ priority }) => <StatusBadge status={`${priority} priority`} tone={PRIORITY_TONE[priority]} />

/** Spent / limit bar. Warning at 80%, danger at 100%. */
export function LimitBar({ spent, limit, label, compact }) {
  const pct = Math.min(100, limit ? (spent / limit) * 100 : 0)
  const tone = pct >= 100 ? "bg-danger" : pct >= 80 ? "bg-warning" : "bg-brand"
  return (
    <div className={cn("flex flex-col gap-1.5", compact ? "w-32" : "w-full")}>
      {!compact && (
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-body-strong">{label}</span>
          <span className="text-caption text-muted tabular">{formatMoney(spent)} of {formatMoney(limit)}</span>
        </div>
      )}
      <div className="h-1.5 overflow-hidden rounded-pill bg-subtle">
        <div className={cn("h-full rounded-pill", tone)} style={{ width: `${pct}%` }} />
      </div>
      {compact && <span className="text-caption text-muted tabular">{Math.round(pct)}% of {formatMoney(limit)}</span>}
    </div>
  )
}
