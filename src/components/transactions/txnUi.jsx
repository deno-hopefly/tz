import {
  ArrowDownLeft, ArrowLeftRight, ArrowUpRight, BadgePercent, CreditCard, Gift, Hotel, Plane, Receipt,
  RefreshCw, RotateCcw, ShoppingBag, Smartphone, Wallet,
} from "lucide-react"
import { TXN_TYPES } from "@/data/transactions.mock"
import { formatMoney } from "@/utils/format"
import { cn } from "@/utils/cn"

const ICONS = {
  deposit: ArrowDownLeft, withdraw: ArrowUpRight, transfer: ArrowLeftRight, exchange: RefreshCw,
  cardTopup: Wallet, cardSpend: CreditCard, recharge: Smartphone, bill: Receipt, voucher: Gift,
  shop: ShoppingBag, flight: Plane, hotel: Hotel, cashback: BadgePercent, refund: RotateCcw,
}

/** Round icon + type label (+ description) - same everywhere a transaction is listed. */
export function TxnType({ txn, showDescription = true }) {
  const Icon = ICONS[txn.type] || ArrowLeftRight
  const incoming = txn.direction === "in"
  return (
    <span className="flex items-center gap-3">
      <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-pill", incoming ? "bg-success-bg text-success-text" : "bg-subtle text-ink")}>
        <Icon className="size-4" strokeWidth={1.75} />
      </span>
      <span className="min-w-0">
        <span className="block text-body-strong">{TXN_TYPES[txn.type]?.label}</span>
        {showDescription && <span className="block truncate text-caption text-muted">{txn.description}</span>}
      </span>
    </span>
  )
}

/** +$500.00 (green) / −$129.00 */
export function TxnAmount({ txn, className }) {
  const incoming = txn.direction === "in"
  return (
    <span className={cn("text-body-strong tabular", incoming && "text-success-text", txn.status === "Failed" && "text-muted line-through", className)}>
      {incoming ? "+" : "−"}{formatMoney(txn.amount, txn.currency)}
    </span>
  )
}
