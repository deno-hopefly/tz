import { CreditCard, Snowflake, Trash2 } from "lucide-react"
import Card from "@/components/ui/Card"
import StatusBadge from "@/components/ui/StatusBadge"
import Button from "@/components/ui/Button"
import EmptyState from "@/components/ui/EmptyState"
import { toast } from "@/store/toast.store"
import { formatMoney } from "@/utils/format"
import { cn } from "@/utils/cn"

const FACE = {
  Gold: "bg-linear-to-br from-cream via-gold to-brand text-ink",
  Silver: "bg-linear-to-br from-white via-subtle-2 to-muted text-ink",
}

export function CardFace({ card }) {
  return (
    <div className={cn("relative flex aspect-8/5 flex-col justify-between overflow-hidden rounded-card p-5", FACE[card.tier])}>
      <div className="flex items-center justify-between">
        <span className="text-h3 italic">TizoPay</span>
        <span className="text-overline uppercase">{card.tier}</span>
      </div>
      <div>
        <p className="text-caption opacity-70">Available balance</p>
        <p className="text-h1 tabular">{formatMoney(card.balance)}</p>
      </div>
      <div className="flex items-center justify-between font-mono text-caption">
        <span>•••• •••• •••• {card.last4}</span>
        <span>{card.expiry}</span>
      </div>
    </div>
  )
}

export default function CardsTab({ detail }) {
  if (!detail.cards.length) {
    return <Card><EmptyState icon={CreditCard} title="No cards issued" text="This user hasn't applied for a virtual card yet." /></Card>
  }
  return (
    <div className="grid gap-section md:grid-cols-2 xl:grid-cols-3">
      {detail.cards.map((c) => {
        const pct = Math.round((c.spent / c.limit) * 100)
        return (
          <Card key={c.id}>
            <div className="flex flex-col gap-stack">
              <CardFace card={c} />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-body-strong">{c.name}</p>
                  <p className="text-caption text-muted">Virtual · {c.id}</p>
                </div>
                <StatusBadge status={c.status} />
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-caption">
                  <span className="text-muted">Monthly limit used</span>
                  <span className="font-medium tabular">{formatMoney(c.spent)} / {formatMoney(c.limit)}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-pill bg-subtle">
                  <div className="h-full rounded-pill bg-brand" style={{ width: `${pct}%` }} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 border-t border-line pt-4">
                <Button variant="info-soft" size="sm" icon={Snowflake} className="justify-center" disabled={c.status !== "Active"}
                  onClick={() => toast.success("Card frozen", `${c.name} ••${c.last4}`)}>Freeze</Button>
                <Button variant="danger-soft" size="sm" icon={Trash2} className="justify-center"
                  onClick={() => toast.error("Needs confirmation", "Terminate flow comes with the Cards module.")}>Terminate</Button>
              </div>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
