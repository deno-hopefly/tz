import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { Calendar, ChevronLeft, Palette, CreditCard, Gauge, Globe, Hash, Plane, Repeat, Store, User, Wifi } from "lucide-react"
import DetailHeader from "@/components/ui/DetailHeader"
import Card from "@/components/ui/Card"
import Button from "@/components/ui/Button"
import StatusBadge from "@/components/ui/StatusBadge"
import DetailList, { CopyButton } from "@/components/ui/DetailList"
import DataTable from "@/components/ui/DataTable"
import EmptyState from "@/components/ui/EmptyState"
import Switch from "@/components/ui/Switch"
import CardFace from "@/components/cards/CardFace"
import CardActionModal from "@/components/cards/CardActionModal"
import CardIssueModal from "@/components/cards/CardIssueModal"
import EditLimitsModal from "@/components/cards/EditLimitsModal"
import { LimitBar, PriorityBadge } from "@/components/cards/cardUi"
import { CARD_ACTIONS, cardActionsFor } from "@/components/cards/cardActions"
import { useCardsStore } from "@/store/cards.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney } from "@/utils/format"
import { cn } from "@/utils/cn"

const CONTROLS = [
  ["online", Globe, "Online payments", "E-commerce and in-app purchases"],
  ["international", Plane, "International payments", "Payments outside the user's country"],
  ["inStore", Store, "In-store payments", "Physical terminals (Apple / Google Pay)"],
  ["recurring", Repeat, "Recurring payments", "Subscriptions and saved-card charges"],
  ["contactless", Wifi, "Contactless", "Tap to pay"],
]

export default function CardDetailPage() {
  const { id } = useParams()
  const card = useCardsStore((s) => s.cards.find((c) => c.id === id))
  const allIssues = useCardsStore((s) => s.issues)
  const updateCard = useCardsStore((s) => s.updateCard)
  const [action, setAction] = useState(null)
  const [editLimits, setEditLimits] = useState(false)
  const [issue, setIssue] = useState(null)

  if (!card) {
    return (
      <Card>
        <EmptyState icon={CreditCard} title="Card not found" text={`No card with ID ${id}.`} />
        <div className="flex justify-center"><Link to="/cards"><Button variant="secondary">Back to cards</Button></Link></div>
      </Card>
    )
  }

  const issues = allIssues.filter((x) => x.cardId === card.id)
  const acts = cardActionsFor(card.status)
  const locked = card.status === "Terminated"
  const toggle = (key, label) => (v) => {
    updateCard(card.id, (c) => ({ controls: { ...c.controls, [key]: v } }))
    toast.success(`${label} ${v ? "enabled" : "disabled"}`, `${card.name} •••• ${card.last4}`)
  }

  const txnColumns = [
    {
      key: "merchant", header: "Merchant",
      render: (r) => (
        <span className="min-w-0">
          <span className="block text-body-strong">{r.merchant}</span>
          <span className="block text-caption text-muted">{r.description} · {r.country}</span>
        </span>
      ),
    },
    { key: "date", header: "Date", render: (r) => <span className="text-secondary">{formatDate(r.date)}</span> },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    {
      key: "amount", header: "Amount", align: "right",
      render: (r) => (
        <span className={cn("text-body-strong tabular", r.direction === "in" ? "text-success-text" : r.status === "Declined" && "text-muted line-through")}>
          {r.direction === "in" ? "+" : "−"}{formatMoney(r.amount)}
        </span>
      ),
    },
  ]

  return (
    <>
      <Link to="/cards" className="flex w-fit items-center gap-1 text-body text-secondary hover:text-ink">
        <ChevronLeft className="size-4" /> Cards <span className="text-muted">/ {card.name}</span>
      </Link>

      <DetailHeader
        leading={<CardFace card={card} size="sm" />}
        title={card.name}
        badges={<><StatusBadge status={card.status} />{card.isDefault && <StatusBadge status="Default card" tone="info" />}</>}
        meta={[
          <span key="no" className="flex items-center gap-1.5 font-mono tabular text-ink"><CreditCard className="size-3.5 shrink-0 text-muted" strokeWidth={1.75} />•••• {card.last4}<CopyButton value={card.last4} /></span>,
          <Link key="u" to={`/users/${card.userId}`} className="flex items-center gap-1.5 font-medium text-ink hover:underline"><User className="size-3.5 shrink-0 text-muted" strokeWidth={1.75} />{card.userName}</Link>,
          <span key="id" className="flex items-center gap-1.5 font-mono text-caption"><Hash className="size-3.5 shrink-0 text-muted" strokeWidth={1.75} />{card.id}<CopyButton value={card.id} /></span>,
          <span key="iss" className="flex items-center gap-1.5"><Calendar className="size-3.5 shrink-0 text-muted" strokeWidth={1.75} />Issued {formatDate(card.issuedAt)}</span>,
        ]}
        actions={
          (acts.freeze || acts.terminate) && (
            <>
              {acts.freeze && (
                <Button variant={acts.freeze === "freeze" ? "info-soft" : "success-soft"} icon={CARD_ACTIONS[acts.freeze].icon} onClick={() => setAction(acts.freeze)}>
                  {acts.freeze === "freeze" ? "Freeze" : "Unfreeze"}
                </Button>
              )}
              {acts.terminate && <Button variant="danger-soft" icon={CARD_ACTIONS.terminate.icon} onClick={() => setAction("terminate")}>Terminate</Button>}
            </>
          )
        }
      />

      <div className="grid gap-section xl:grid-cols-3">
        <div className="flex flex-col gap-section">
          <Card>
            <div className="flex flex-col gap-stack">
              <CardFace card={card} />
              <DetailList
                items={[
                  { label: "Available balance", value: formatMoney(card.balance) },
                  { label: "Card number", value: `•••• ${card.last4}`, copy: card.last4, mono: true, icon: CreditCard },
                  { label: "Design", value: card.design, icon: Palette },
                  { label: "Type", value: card.type },
                  { label: "Network", value: card.network, icon: Globe },
                  { label: "Expiry", value: card.expiry, mono: true },
                  { label: "Last used", value: card.lastUsed ? formatDate(card.lastUsed) : "Never" },
                  { label: "Card ID", value: card.id, copy: card.id, mono: true },
                ]}
              />
            </div>
          </Card>
          <Card title="Fees">
            <DetailList columns={1} items={[
              { label: "Currency conversion", value: `${card.fees.conversion}%` },
              { label: "International transaction", value: `${card.fees.international}%` },
            ]} />
          </Card>
        </div>

        <div className="flex flex-col gap-section xl:col-span-2">
          <Card title="Spending limits" subtitle="What the card can spend before payments are declined"
            action={!locked && <Button variant="secondary" size="sm" icon={Gauge} onClick={() => setEditLimits(true)}>Edit limits</Button>}>
            <div className="grid gap-stack sm:grid-cols-3">
              {[["daily", "Daily"], ["weekly", "Weekly"], ["monthly", "Monthly"]].map(([k, l]) => (
                <LimitBar key={k} label={l} spent={card.limits[k].spent} limit={card.limits[k].limit} />
              ))}
            </div>
          </Card>

          <Card flush title="Payment controls" subtitle="Changes apply instantly and the user sees them in the app">
            <div className="divide-y divide-line">
              {CONTROLS.map(([k, Icon, label, hint]) => (
                <div key={k} className="flex items-center gap-4 px-card py-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-subtle text-secondary"><Icon className="size-4" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-body-strong">{label}</span>
                    <span className="block text-caption text-muted">{hint}</span>
                  </span>
                  <Switch checked={card.controls[k]} disabled={locked} onChange={toggle(k, label)} label={label} />
                </div>
              ))}
            </div>
          </Card>

          <Card flush title="Issue reports" subtitle="Reported by the user from the app">
            {issues.length ? (
              <div className="divide-y divide-line">
                {issues.map((x) => (
                  <button key={x.id} onClick={() => setIssue(x.id)} className="flex w-full items-center gap-4 px-card py-3 text-left hover:bg-subtle">
                    <span className="min-w-0 flex-1">
                      <span className="block text-body-strong">{x.category}</span>
                      <span className="block truncate text-caption text-muted">{x.id} · {x.subject} · {formatDate(x.createdAt)}</span>
                    </span>
                    <PriorityBadge priority={x.priority} />
                    <StatusBadge status={x.status} />
                  </button>
                ))}
              </div>
            ) : (
              <p className="px-card pb-card text-body text-muted">No issues reported for this card.</p>
            )}
          </Card>

          <Card flush title="Card transactions" subtitle={`${card.transactions.length} most recent`}>
            <DataTable columns={txnColumns} rows={card.transactions}
              empty={{ icon: CreditCard, title: "No transactions yet", text: "The card hasn't been used." }} />
          </Card>
        </div>
      </div>

      {action && <CardActionModal action={action} card={card} onClose={() => setAction(null)} />}
      {editLimits && <EditLimitsModal open card={card} onClose={() => setEditLimits(false)} />}
      {issue && <CardIssueModal id={issue} queue={[issue]} onNavigate={setIssue} onClose={() => setIssue(null)} />}
    </>
  )
}
