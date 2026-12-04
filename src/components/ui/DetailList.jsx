import { useState } from "react"
import {
  AtSign, BadgePercent, Banknote, Building2, Calendar, Check, Clock, Coins, Copy, CreditCard, Fingerprint, Gift, Globe,
  CircleCheck, Hash, Info, Send, KeyRound, Landmark, Link2, LogIn, MapPin, Phone, Receipt, ShieldCheck, Smartphone, Tag, User, Wallet,
} from "lucide-react"

// label -> icon, so every detail list gets icons without each page passing them (pass `icon` to override)
const ICONS = [
  [/brand/i, Tag], [/^value$|face value/i, Banknote], [/sent to|recipient/i, Send], [/redeemed/i, CircleCheck],
  [/e-?mail/i, AtSign], [/phone|mobile number/i, Phone], [/device/i, Smartphone], [/login|sign.?in/i, LogIn],
  [/two-factor|2fa|security|kyc|verified/i, ShieldCheck], [/password|pin|key/i, KeyRound], [/referral|code|coupon/i, Gift],
  [/\bid\b|reference|ref\b|number|hash|txn/i, Hash], [/name|user|admin|by$|owner/i, User],
  [/date|birth|joined|created|expires|expiry|valid/i, Calendar], [/time|last|updated|at$/i, Clock],
  [/country|region|nationality/i, Globe], [/address|city|location/i, MapPin], [/currenc/i, Coins],
  [/wallet|balance/i, Wallet], [/card/i, CreditCard], [/bank|iban|swift/i, Landmark], [/fee|commission|markup|rate/i, BadgePercent],
  [/amount|total|limit|paid|receive/i, Banknote], [/merchant|biller|provider|operator/i, Building2], [/method|channel/i, Receipt],
  [/status|type|category|plan/i, Tag], [/link|url/i, Link2], [/document/i, Fingerprint],
]
const iconFor = (label) => ICONS.find(([re]) => re.test(String(label)))?.[1] || Info
import { cn } from "@/utils/cn"

/**
 * Label / value grid for "view" screens (modals, detail pages, drawers).
 * items: [{ label, value, copy?: string, mono?: boolean, full?: boolean }]
 *   mono  IDs, account numbers, addresses: same font as other values, tabular digits, wraps instead of cutting
 */
export default function DetailList({ items, columns = 2, className }) {
  // an item left alone in its row (before a full-width item, or last) spans the row - no empty cells
  let col = 0
  const spans = items.map((it, i) => {
    if (it.full) { col = 0; return true }
    const next = items[i + 1]
    const alone = columns === 2 && col === 0 && (!next || next.full)
    col = (col + 1) % columns
    return alone
  })
  return (
    <dl
      className={cn(
        "grid overflow-hidden rounded-sm border border-line",
        columns === 2 ? "sm:grid-cols-2" : columns === 3 ? "sm:grid-cols-3" : "",
        className,
      )}
    >
      {items.map((it, i) => (
        <div key={it.label} className={cn("-mt-px -ml-px flex flex-col gap-1 border-t border-l border-line px-4 py-3 max-sm:flex-row max-sm:items-center max-sm:justify-between max-sm:gap-4", spans[i] && "sm:col-span-full")}>
          <dt className="flex shrink-0 items-center gap-1.5 text-caption text-muted">
            {(() => { const I = it.icon || iconFor(it.label); return <I className="size-3.5 shrink-0" strokeWidth={1.75} /> })()}
            {it.label}
          </dt>
          {/* every value: same font, size and colour - `mono` only lines digits up and keeps long codes whole */}
          <dd className="flex min-w-0 items-center gap-2 text-body text-ink max-sm:justify-end max-sm:text-right">
            <span className={cn("min-w-0", it.mono ? (String(it.value ?? "").length <= 24 ? "shrink-0 tabular whitespace-nowrap" : "tabular break-all") : "truncate")}>{it.value ?? "—"}</span>
            {it.copy && <CopyButton value={it.copy} />}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function CopyButton({ value }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      title="Copy"
      onClick={(e) => {
        e.stopPropagation()
        navigator.clipboard?.writeText(value)
        setDone(true)
        setTimeout(() => setDone(false), 1200)
      }}
      className="shrink-0 text-muted transition-colors hover:text-ink"
    >
      {done ? <Check className="size-3.5 text-success-text" /> : <Copy className="size-3.5" />}
    </button>
  )
}
