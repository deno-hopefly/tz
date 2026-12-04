import { cn } from "@/utils/cn"

/**
 * KPI card - same on Dashboard, Users, Wallets, Cards... pages.
 * Put them in STAT_GRID: desktop = grid of cards, mobile = swipeable row (snap), nothing truncated.
 *
 *   label    "Total users"
 *   value    "12,480"
 *   icon     lucide icon (tinted box)
 *   tone     icon box tint: neutral | brand | success | warning | info | danger
 *   (trend % is not shown)
 */
const ICON_TONE = {
  neutral: "bg-subtle text-ink",
  brand: "bg-danger-bg text-danger-text",
  success: "bg-success-bg text-success-text",
  warning: "bg-warning-bg text-warning-text",
  info: "bg-info-bg text-info-text",
  danger: "bg-danger-bg text-danger-text",
}

/** Wrapper class for a row of StatCards. */
export const STAT_GRID =
  "grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4"

// meta is no longer shown - the card is only icon, label and value.
// The icon sits in the corner; the value gets the full card width so long amounts are not cut.
export default function StatCard({ label, value, icon: Icon, tone = "neutral" }) {
  return (
    <div className="relative flex min-w-0 flex-col justify-between gap-2 rounded-card border border-line bg-surface p-3.5 sm:gap-3 sm:p-card">
      {Icon && (
        <span className={cn("absolute top-3 right-3 flex size-8 items-center justify-center rounded-[10px] sm:top-card sm:right-card sm:size-11", ICON_TONE[tone])}>
          <Icon className="size-4 sm:size-5" strokeWidth={1.75} />
        </span>
      )}
      <span className={cn("text-caption leading-snug text-secondary sm:text-body", Icon && "min-h-[30px] pr-10 sm:min-h-0 sm:pr-14")}>{label}</span>
      <span className="text-h3 break-all tabular min-[400px]:text-h2 sm:text-display">{value}</span>
    </div>
  )
}
