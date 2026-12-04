import { Bitcoin, Landmark, ShieldAlert, ShieldCheck, Shield } from "lucide-react"
import { cn } from "@/utils/cn"

const RISK = {
  Low: ["bg-success-bg text-success-text", ShieldCheck],
  Medium: ["bg-warning-bg text-warning-text", Shield],
  High: ["bg-danger-bg text-danger-text", ShieldAlert],
}

export function RiskBadge({ risk, score }) {
  const [cls, Icon] = RISK[risk]
  return (
    <span className={cn("inline-flex h-badge items-center gap-1 rounded-pill px-2.5 text-caption font-medium whitespace-nowrap", cls)}>
      <Icon className="size-3.5" strokeWidth={2} />
      {risk}{score !== undefined && <span className="tabular opacity-70">· {score}</span>}
    </span>
  )
}

/** Bank or crypto destination - icon + short text. */
export function WithdrawMethod({ w, full }) {
  const crypto = w.method === "crypto"
  const Icon = crypto ? Bitcoin : Landmark
  const d = w.destination
  return (
    <span className="flex items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-subtle text-ink">
        <Icon className="size-4" strokeWidth={1.75} />
      </span>
      <span className="min-w-0">
        <span className="block text-body">{crypto ? `USDT · ${d.network}` : d.bank}</span>
        <span className={cn("block text-caption text-muted", crypto && "font-mono", !full && "max-w-40 truncate")}>
          {crypto ? d.address : `${d.holder} · ${d.account}`}
        </span>
      </span>
    </span>
  )
}

/** "5h" - orange after 12h, red after 24h (withdrawal SLA). */
export function WaitingTime({ since }) {
  const h = Math.max(0, Math.round((Date.now() - new Date(since).getTime()) / 3600000))
  const tone = h >= 24 ? "text-danger-text" : h >= 12 ? "text-warning-text" : "text-secondary"
  return <span className={cn("text-body tabular", tone)}>{h < 1 ? "< 1h" : h < 24 ? `${h}h` : `${Math.floor(h / 24)}d ${h % 24}h`}</span>
}
