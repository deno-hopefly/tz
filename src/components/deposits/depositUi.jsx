import { Bitcoin, CreditCard, Landmark } from "lucide-react"
import { cn } from "@/utils/cn"

const META = {
  crypto: [Bitcoin, (d) => `USDT · ${d.source.network}`, (d) => d.source.from, true],
  bank: [Landmark, (d) => d.source.bank, (d) => `${d.source.sender} · ${d.source.account}`, false],
  card: [CreditCard, (d) => `${d.source.brand} card`, (d) => `•••• ${d.source.last4}`, false],
}

/** Where the money came from: icon + short text. */
export function DepositSource({ d, full }) {
  const [Icon, title, sub, mono] = META[d.method]
  return (
    <span className="flex items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-success-bg text-success-text">
        <Icon className="size-4" strokeWidth={1.75} />
      </span>
      <span className="min-w-0">
        <span className="block text-body">{title(d)}</span>
        <span className={cn("block text-caption text-muted", mono && "font-mono", !full && "max-w-40 truncate")}>{sub(d)}</span>
      </span>
    </span>
  )
}

/** 8 / 12 confirmations progress (crypto). */
export function Confirmations({ source, compact }) {
  const pct = Math.round((source.confirmations / source.required) * 100)
  const done = source.confirmations >= source.required
  return (
    <span className={cn("flex items-center gap-2", compact ? "" : "w-full")}>
      <span className={cn("h-1.5 overflow-hidden rounded-pill bg-subtle", compact ? "w-16" : "flex-1")}>
        <span className={cn("block h-full rounded-pill", done ? "bg-success" : "bg-info")} style={{ width: `${pct}%` }} />
      </span>
      <span className="text-caption text-secondary tabular">{source.confirmations}/{source.required}</span>
    </span>
  )
}
