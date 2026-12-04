import { CreditCard, Snowflake, Trash2 } from "lucide-react"
import Card from "@/components/ui/Card"
import StatusBadge from "@/components/ui/StatusBadge"
import Button from "@/components/ui/Button"
import EmptyState from "@/components/ui/EmptyState"
import { toast } from "@/store/toast.store"
import { formatMoney } from "@/utils/format"
import CardFace from "@/components/cards/CardFace"

// user-detail cards carry a tier (Gold / Silver) - show the same artwork as the Cards module
const asCard = (c) => ({ ...c, design: c.tier, type: "Virtual" })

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
              <CardFace card={asCard(c)} />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-body-strong">{c.name} <span className="text-muted tabular">•••• {c.last4}</span></p>
                  <p className="text-caption text-muted">{c.tier} · Virtual · Balance {formatMoney(c.balance)}</p>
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
