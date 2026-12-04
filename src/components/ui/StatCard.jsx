import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import { cn } from "@/utils/cn"

/**
 * KPI card - same on Dashboard, Users, Wallets, Cards... pages.
 *
 *   label    "Total users"
 *   value    "12,480"
 *   icon     lucide icon (top-right box)
 *   tone     icon box tint: neutral | brand | success | warning | info | danger
 *   trend    number, e.g. 8.2 / -2.1  -> green / red chip (optional)
 *   meta     short fact under the value, e.g. "+1,024 new this month"
 */
const ICON_TONE = {
  neutral: "bg-subtle text-ink",
  brand: "bg-danger-bg text-danger-text",
  success: "bg-success-bg text-success-text",
  warning: "bg-warning-bg text-warning-text",
  info: "bg-info-bg text-info-text",
  danger: "bg-danger-bg text-danger-text",
}

export default function StatCard({ label, value, icon: Icon, tone = "neutral", trend, meta }) {
  const up = trend >= 0
  return (
    <div className="flex flex-col rounded-card border border-line bg-surface">
      <div className="flex flex-col gap-3 p-card">
        <div className="flex items-center justify-between gap-3">
          <span className="text-body text-secondary">{label}</span>
          {Icon && (
            <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-sm", ICON_TONE[tone])}>
              <Icon className="size-4" strokeWidth={1.75} />
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-display tabular">{value}</span>
          {trend !== undefined && (
            <span
              className={cn(
                "inline-flex h-6 items-center gap-0.5 rounded-pill px-2 text-caption font-medium tabular",
                up ? "bg-success-bg text-success-text" : "bg-danger-bg text-danger-text",
              )}
            >
              {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
              {Math.abs(trend)}%
            </span>
          )}
        </div>
      </div>
      {meta && (
        <div className="mt-auto border-t border-line px-card py-3 text-caption text-muted">
          {meta}
        </div>
      )}
    </div>
  )
}
