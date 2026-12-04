import { useState } from "react"
import { Award, CreditCard, Send, ShoppingBag, Wallet } from "lucide-react"
import Card from "@/components/ui/Card"
import StatCard from "@/components/ui/StatCard"
import DataTable from "@/components/ui/DataTable"
import DetailList from "@/components/ui/DetailList"
import StatusBadge from "@/components/ui/StatusBadge"
import Button from "@/components/ui/Button"
import Textarea from "@/components/ui/Textarea"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney, formatNumber } from "@/utils/format"
import { TXN_COLUMNS, useUserTransactions } from "./txnColumns"

const RISK_TONE = { Low: "success", Medium: "warning", High: "danger" }

export default function OverviewTab({ user, detail, goTo }) {
  const txns = useUserTransactions(user.id)
  const [notes, setNotes] = useState(detail.notes)
  const [draft, setDraft] = useState("")

  const addNote = () => {
    if (!draft.trim()) return
    setNotes((n) => [{ id: Date.now(), text: draft.trim(), by: "Rahul Verma", time: new Date().toISOString() }, ...n])
    setDraft("")
    toast.success("Note added")
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Wallet balance" value={formatMoney(user.balance)} icon={Wallet} tone="brand"
          meta={<>Across <span className="font-medium text-ink">{user.wallets.length}</span> currencies</>} />
        <StatCard label="Total spent" value={formatMoney(detail.stats.totalSpent)} icon={ShoppingBag} tone="info"
          meta={<><span className="font-medium text-ink">{formatNumber(user.txnCount)}</span> transactions in total</>} />
        <StatCard label="Virtual cards" value={user.cards} icon={CreditCard} tone="success"
          meta={user.cards ? `${detail.cards.filter((c) => c.status === "Active").length} active` : "No cards issued"} />
        <StatCard label="Reward points" value={formatNumber(detail.stats.rewardPoints)} icon={Award} tone="warning"
          meta={<><span className="font-medium text-ink">{detail.stats.referrals}</span> successful referrals</>} />
      </div>

      <div className="grid gap-section xl:grid-cols-3">
        <div className="flex flex-col gap-section xl:col-span-2">
          <Card
            title="Recent transactions"
            action={<Button variant="ghost" size="sm" onClick={() => goTo("transactions")}>View all</Button>}
            flush
          >
            <DataTable columns={TXN_COLUMNS} rows={txns.slice(0, 5)} />
          </Card>

          <Card title="Personal information">
            <DetailList
              items={[
                { label: "Full name", value: user.name },
                { label: "User ID", value: user.id, copy: user.id, mono: true },
                { label: "Email", value: user.email, copy: user.email },
                { label: "Phone", value: user.phone },
                { label: "Date of birth", value: formatDate(user.dob).split(",")[0] },
                { label: "Country", value: user.country },
                { label: "Referral code", value: user.referral, copy: user.referral || undefined, mono: !!user.referral },
                { label: "Joined", value: formatDate(user.joined) },
              ]}
            />
          </Card>
        </div>

        <div className="flex flex-col gap-section">
          <Card title="Account health">
            <div className="flex flex-col divide-y divide-line">
              {[
                ["Risk level", <StatusBadge key="r" status={detail.risk} tone={RISK_TONE[detail.risk]} />],
                ["Account status", <StatusBadge key="s" status={user.status} />],
                ["KYC", <StatusBadge key="k" status={user.kyc} />],
                ["Two-factor auth", user.twoFA ? "Enabled" : <StatusBadge key="t" status="Disabled" tone="warning" />],
                ["Last login", formatDate(user.lastLogin)],
                ["Last device", user.device],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <span className="text-body text-secondary">{k}</span>
                  <span className="text-right text-body">{v}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Internal notes" subtitle="Only visible to admins">
            <div className="flex flex-col gap-stack">
              <Textarea rows={2} placeholder="Write a note about this user…" value={draft} onChange={(e) => setDraft(e.target.value)} />
              <Button size="sm" icon={Send} className="self-end" onClick={addNote} disabled={!draft.trim()}>Add note</Button>
              {notes.map((n) => (
                <div key={n.id} className="flex flex-col gap-1 rounded-sm bg-subtle px-4 py-3">
                  <p className="text-body">{n.text}</p>
                  <p className="text-caption text-muted">{n.by} · {formatDate(n.time)}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
