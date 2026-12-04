import { formatMoney } from "@/utils/format"
import { cn } from "@/utils/cn"

// Card designs from the app (Figma): gold, silver, red, yellow, bronze
const DESIGN = {
  Gold: "bg-linear-to-br from-cream via-gold to-brand text-ink",
  Silver: "bg-linear-to-br from-white via-subtle-2 to-muted text-ink",
  Red: "bg-linear-to-br from-brand to-brand-dark text-white",
  Yellow: "bg-linear-to-br from-cream to-gold text-ink",
  Bronze: "bg-linear-to-br from-cream via-warning to-brand-dark text-white",
}

/** Visual card, same proportions as a real card (8:5). size: sm (table thumb) | md */
export default function CardFace({ card, size = "md", showNumber = true }) {
  const dim = card.status === "Terminated" ? "grayscale opacity-60" : card.status === "Frozen" || card.status === "Locked" ? "saturate-50" : ""
  if (size === "sm") {
    return <span className={cn("block aspect-8/5 w-14 shrink-0 rounded-sm", DESIGN[card.design], dim)} />
  }
  return (
    <div className={cn("relative flex aspect-8/5 w-full flex-col justify-between overflow-hidden rounded-card p-5", DESIGN[card.design], dim)}>
      <div className="flex items-center justify-between">
        <span className="text-h3 italic">TizoPay</span>
        <span className="text-overline uppercase opacity-80">{card.type} card</span>
      </div>
      <div>
        <p className="text-caption opacity-70">Available balance</p>
        <p className="text-h1 tabular">{formatMoney(card.balance)}</p>
      </div>
      <div className="flex items-center justify-between text-caption">
        {showNumber && <span className="font-mono">•••• •••• •••• {card.last4}</span>}
        <span className="flex items-center gap-3">
          <span className="font-mono">{card.expiry}</span>
          <span className="font-semibold italic">{card.network === "Visa" ? "VISA" : "mastercard"}</span>
        </span>
      </div>
    </div>
  )
}
