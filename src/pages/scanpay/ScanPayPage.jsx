import { useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { AlertTriangle, CheckCircle2, CreditCard, Download, ExternalLink, FileCheck, MessageSquareWarning, QrCode, Store, Undo2, XCircle } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import StatCard from "@/components/ui/StatCard"
import Button from "@/components/ui/Button"
import Select from "@/components/ui/Select"
import Tabs from "@/components/ui/Tabs"
import Switch from "@/components/ui/Switch"
import StatusBadge from "@/components/ui/StatusBadge"
import Avatar from "@/components/ui/Avatar"
import DataTable from "@/components/ui/DataTable"
import Modal, { ModalSection } from "@/components/ui/Modal"
import DetailList from "@/components/ui/DetailList"
import ConfirmModal from "@/components/ui/ConfirmModal"
import OrdersPanel from "@/components/services/OrdersPanel"
import { mockRetry } from "@/store/createServiceStore"
import { MDR, MERCHANT_CATEGORIES } from "@/data/scanpay.mock"
import { useScanPayStore } from "@/store/scanpay.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney, formatNumber } from "@/utils/format"
import { cn } from "@/utils/cn"
import FilterBar from "@/components/ui/FilterBar"

const DAY = 24 * 3600000
const KYB_TONE = { Verified: "success", Pending: "warning", Rejected: "danger" }

/* ---------------- Payments ---------------- */

function Payments() {
  const orders = useScanPayStore((s) => s.orders)
  const updateOrder = useScanPayStore((s) => s.updateOrder)
  return (
    <OrdersPanel
      service="QR payment"
      orders={orders}
      updateOrder={updateOrder}
      statuses={["Success", "Pending", "Declined", "Failed", "Refunded"]}
      categories={{ label: "All categories", key: (o) => o.category, options: MERCHANT_CATEGORIES }}
      emptyIcon={QrCode}
      search={(o) => `${o.merchant} ${o.cardLast4} ${o.city}`}
      columns={[
        { key: "m", header: "Merchant", render: (o) => <span className="flex flex-col"><span className="text-body-strong">{o.merchant}</span><span className="text-caption text-muted">{o.category} · {o.city}</span></span> },
        {
          key: "c", header: "Paid with",
          render: (o) => <Link to={`/cards/${o.cardId}`} onClick={(e) => e.stopPropagation()} className="flex items-center gap-1.5 text-secondary hover:text-ink"><CreditCard className="size-4" /> {o.cardName} •••• {o.cardLast4}</Link>,
        },
      ]}
      modal={(o) => ({
        title: `${o.merchant} · ${formatMoney(o.amount)}`,
        subtitle: o.status === "Declined" && (
          <div className="rounded-sm bg-warning-bg px-4 py-3 text-body text-warning-text"><span className="font-medium">Declined:</span> {o.failureReason}. The card was not charged, no refund needed.</div>
        ),
        details: [
          { label: "Merchant", value: <Link to="?tab=merchants" className="hover:underline">{o.merchant}</Link> },
          { label: "Location", value: o.city },
          { label: "Card", value: <Link to={`/cards/${o.cardId}`} className="hover:underline">{o.cardName} •••• {o.cardLast4}</Link> },
          { label: "Merchant fee (MDR)", value: `${MDR}% · ${formatMoney(o.commission)}` },
        ],
      })}
      onRetry={mockRetry("Success")}
      attention={["Pending", "Failed"]}
    />
  )
}

/* ---------------- Merchants ---------------- */

function KybModal({ m, onClose }) {
  const update = useScanPayStore((s) => s.updateMerchant)
  const [confirm, setConfirm] = useState(null)
  const pending = m.kyb === "Pending"
  return (
    <>
      <Modal open onClose={onClose} size="lg" icon={Store} title={m.name} subtitle={`${m.id} · ${m.category} · ${m.city}`}
        footer={pending ? (
          <><Button variant="danger-soft" icon={XCircle} onClick={() => setConfirm("reject")}>Reject</Button><Button variant="success" icon={CheckCircle2} onClick={() => setConfirm("approve")}>Approve merchant</Button></>
        ) : <Button variant="secondary" onClick={onClose}>Close</Button>}>
        <div className="flex flex-col gap-section">
          {m.note && <div className={cn("flex gap-3 rounded-sm px-4 py-3 text-body", m.kyb === "Rejected" ? "bg-danger-bg text-danger-text" : "bg-warning-bg text-warning-text")}><AlertTriangle className="mt-0.5 size-4 shrink-0" /> {m.note}</div>}
          <ModalSection title="Business (KYB)">
            <DetailList items={[
              { label: "Status", value: <StatusBadge status={m.kyb} tone={KYB_TONE[m.kyb]} /> },
              { label: "Owner", value: m.owner },
              { label: "Trade licence", value: m.tradeLicense, mono: true },
              { label: "Submitted", value: formatDate(m.submittedAt) },
            ]} />
            {pending && (
              <div className="grid gap-3 sm:grid-cols-3">
                {["Trade licence", "Owner Emirates ID", "Shop photo"].map((d) => (
                  <button key={d} onClick={() => toast.info("Document viewer", "Opens with the API")} className="flex aspect-4/3 flex-col items-center justify-center gap-2 rounded-sm border border-line bg-subtle text-caption text-secondary hover:border-ink">
                    <FileCheck className="size-6" strokeWidth={1.5} /> {d}
                  </button>
                ))}
              </div>
            )}
          </ModalSection>
          {m.kyb === "Verified" && (
            <ModalSection title="Settlement">
              <DetailList items={[
                { label: "Schedule", value: `${m.settlement} (next working day)` },
                { label: "Bank account", value: m.settlementAccount, mono: true },
                { label: "Waiting to settle", value: formatMoney(m.pendingSettlement) },
                { label: "Volume (30d)", value: `${formatMoney(m.volume30d)} · ${formatNumber(m.payments30d)} payments` },
              ]} />
            </ModalSection>
          )}
        </div>
      </Modal>
      <ConfirmModal open={!!confirm} onClose={() => setConfirm(null)}
        tone={confirm === "approve" ? "success" : "danger"} icon={confirm === "approve" ? CheckCircle2 : XCircle}
        title={confirm === "approve" ? `Approve ${m.name}?` : `Reject ${m.name}?`}
        description={confirm === "approve" ? "The merchant gets a QR code and can accept TizoPay card payments." : "The merchant can't accept payments and is told why."}
        impact={confirm === "approve" ? [`${MDR}% fee per payment, settled ${m.settlement}`, "QR code is emailed to the owner"] : undefined}
        reasons={confirm === "approve"
          ? [{ value: "Documents verified", label: "Documents verified" }, { value: "Site visit done", label: "Site visit done" }]
          : [{ value: "Licence invalid", label: "Trade licence invalid / expired" }, { value: "Docs mismatch", label: "Documents don't match" }, { value: "High risk business", label: "High-risk business" }]}
        confirmLabel={confirm === "approve" ? "Approve" : "Reject"}
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 500)) // TODO: API
          const ok = confirm === "approve"
          update(m.id, ok ? { kyb: "Verified", enabled: true, qrCodes: 1, settlementAccount: "AE07 •••• 0000", note: null } : { kyb: "Rejected", enabled: false, note: "KYB rejected" })
          toast.success(ok ? "Merchant approved" : "Merchant rejected", m.name)
          onClose()
        }} />
    </>
  )
}

function Merchants() {
  const merchants = useScanPayStore((s) => s.merchants)
  const update = useScanPayStore((s) => s.updateMerchant)
  const [kyb, setKyb] = useState("all")
  const [open, setOpen] = useState(null)
  const [pause, setPause] = useState(null)
  const rows = merchants.filter((m) => kyb === "all" || m.kyb === kyb)
  const current = merchants.find((m) => m.id === open)

  const columns = [
    { key: "n", header: "Merchant", render: (m) => <span className="flex items-center gap-3"><Avatar name={m.name} /><span className="min-w-0"><span className="block text-body-strong">{m.name}</span><span className="block text-caption text-muted">{m.category} · {m.city}</span></span></span> },
    { key: "k", header: "KYB", render: (m) => <span className="flex flex-col items-start gap-1"><StatusBadge status={m.kyb} tone={KYB_TONE[m.kyb]} />{m.note && <span className="max-w-48 truncate text-caption text-danger-text">{m.note}</span>}</span> },
    { key: "q", header: "QR codes", align: "right", render: (m) => <span className="tabular">{m.qrCodes}</span> },
    { key: "v", header: "Volume (30d)", align: "right", render: (m) => <span className="flex flex-col items-end"><span className="font-medium tabular">{formatMoney(m.volume30d)}</span><span className="text-caption text-muted tabular">{formatNumber(m.payments30d)} payments</span></span> },
    { key: "st", header: "To settle", align: "right", render: (m) => m.pendingSettlement ? <span className="tabular">{formatMoney(m.pendingSettlement)}</span> : <span className="text-muted">—</span> },
    {
      key: "on", header: "Accepting", align: "center",
      render: (m) => (
        <span className="flex justify-center" onClick={(e) => e.stopPropagation()}>
          <Switch checked={m.enabled} disabled={m.kyb !== "Verified"} label={`${m.name} accepting`}
            onChange={(on) => (on ? (update(m.id, { enabled: true, note: null }), toast.success("Merchant live", m.name)) : setPause(m))} />
        </span>
      ),
    },
    { key: "a", header: "", align: "right", render: (m) => <Button variant={m.kyb === "Pending" ? "primary" : "secondary"} size="sm" onClick={(e) => { e.stopPropagation(); setOpen(m.id) }}>{m.kyb === "Pending" ? "Review" : "View"}</Button> },
  ]

  return (
    <>
      <FilterBar>
        <Select value={kyb} onChange={setKyb} options={[{ value: "all", label: "All merchants", count: merchants.length }, ...["Pending", "Verified", "Rejected"].map((k) => ({ value: k, label: k, count: merchants.filter((m) => m.kyb === k).length }))]} />
        <span className="ml-auto text-caption text-muted">Merchant fee {MDR}% · settled next working day</span>
        <Button variant="secondary" icon={Download} className="md:hidden" onClick={() => toast.success("Export started", `${orders.length} QR payments · CSV`)}>Export</Button>
      </FilterBar>
      <DataTable columns={columns} rows={rows} onRowClick={(m) => setOpen(m.id)} empty={{ icon: Store, title: "No merchants", text: "Try another filter." }} />
      {current && <KybModal m={current} onClose={() => setOpen(null)} />}
      <ConfirmModal open={!!pause} onClose={() => setPause(null)} icon={Store} title={`Pause ${pause?.name}?`}
        description="Users get an error when they scan this merchant's QR."
        impact={["New payments are blocked", "Money already received still settles"]}
        reasons={[{ value: "Too many disputes", label: "Too many disputes" }, { value: "Suspected fraud", label: "Suspected fraud" }, { value: "Merchant request", label: "Merchant asked" }]}
        confirmLabel="Pause"
        onConfirm={async () => { update(pause.id, { enabled: false, note: "Paused by admin" }); toast.success("Merchant paused", pause.name) }} />
    </>
  )
}

/* ---------------- Disputes ---------------- */

function Disputes() {
  const disputes = useScanPayStore((s) => s.disputes)
  const orders = useScanPayStore((s) => s.orders)
  const updateDispute = useScanPayStore((s) => s.updateDispute)
  const updateOrder = useScanPayStore((s) => s.updateOrder)
  const [act, setAct] = useState(null) // { d, kind: refund|reject }
  const open = (d) => ["Open", "In review"].includes(d.status)

  const columns = [
    { key: "u", header: "User", render: (d) => <span className="flex items-center gap-3"><Avatar name={d.userName} /><span className="min-w-0"><span className="block text-body-strong">{d.userName}</span><span className="block font-mono text-caption text-muted">{d.id}</span></span></span> },
    { key: "r", header: "Complaint", render: (d) => <span className="flex flex-col"><span className="text-body-strong">{d.reason}</span><span className="text-caption text-muted">{d.merchant} · <span className="font-mono">{d.paymentId}</span></span></span> },
    { key: "s", header: "Status", render: (d) => <span className="flex flex-col items-start gap-1"><StatusBadge status={d.status} />{d.resolution && <span className="text-caption text-muted">{d.resolution}</span>}</span> },
    { key: "d", header: "Raised", render: (d) => <span className="text-secondary">{formatDate(d.createdAt)}</span> },
    { key: "a", header: "Amount", align: "right", render: (d) => <span className="text-body-strong tabular">{formatMoney(d.amount)}</span> },
    {
      key: "x", header: "", align: "right",
      render: (d) => open(d) && (
        <span className="flex justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setAct({ d, kind: "reject" })}>Reject</Button>
          <Button size="sm" icon={Undo2} onClick={() => setAct({ d, kind: "refund" })}>Refund</Button>
        </span>
      ),
    },
  ]

  return (
    <>
      <DataTable columns={columns} rows={[...disputes].sort((a, b) => open(b) - open(a))} empty={{ icon: MessageSquareWarning, title: "No disputes", text: "Nothing reported." }} />
      <ConfirmModal open={!!act} onClose={() => setAct(null)}
        tone={act?.kind === "refund" ? "success" : "danger"} icon={act?.kind === "refund" ? Undo2 : XCircle}
        title={act?.kind === "refund" ? `Refund ${formatMoney(act?.d.amount || 0)} to the card?` : "Reject this dispute?"}
        description={act?.kind === "refund" ? `${act?.d.userName} gets the money back on their card. The amount is taken from ${act?.d.merchant}'s next settlement.` : "The user is told the payment was valid."}
        reasons={act?.kind === "refund"
          ? [{ value: "Merchant confirmed not received", label: "Merchant confirmed not received" }, { value: "Duplicate charge", label: "Duplicate charge" }]
          : [{ value: "Merchant proof", label: "Merchant showed proof" }, { value: "User confirmed", label: "User confirmed the payment" }]}
        confirmLabel={act?.kind === "refund" ? "Refund" : "Reject"}
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 500)) // TODO: API
          const d = act.d
          if (act.kind === "refund") {
            updateDispute(d.id, { status: "Resolved", resolution: "Refunded to card" })
            if (orders.some((o) => o.id === d.paymentId)) updateOrder(d.paymentId, { status: "Refunded", refundedAt: new Date().toISOString(), refundReason: "Dispute " + d.id })
            toast.success("Refunded", `${formatMoney(d.amount)} · ${d.userName}`)
          } else {
            updateDispute(d.id, { status: "Rejected", resolution: "Rejected after review" })
            toast.success("Dispute rejected", d.id)
          }
        }} />
    </>
  )
}

export default function ScanPayPage() {
  const orders = useScanPayStore((s) => s.orders)
  const merchants = useScanPayStore((s) => s.merchants)
  const disputes = useScanPayStore((s) => s.disputes)
  const [params, setParams] = useSearchParams()
  const tab = ["merchants", "disputes"].includes(params.get("tab")) ? params.get("tab") : "payments"

  const today = orders.filter((o) => Date.now() - new Date(o.createdAt) < DAY)
  const finished = today.filter((o) => o.status !== "Pending")
  const ok = finished.filter((o) => o.status === "Success")
  const live = merchants.filter((m) => m.enabled)
  const pendingKyb = merchants.filter((m) => m.kyb === "Pending")
  const openDisputes = disputes.filter((d) => ["Open", "In review"].includes(d.status))

  return (
    <>
      <PageHeader title="Scan & Pay"
        actions={<Button variant="secondary" icon={Download} className="max-md:hidden" onClick={() => toast.success("Export started", `${orders.length} QR payments · CSV`)}>Export</Button>} />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="QR payments today" value={formatMoney(ok.reduce((s, o) => s + o.amount, 0))} icon={QrCode} tone="brand" meta={<><span className="font-medium text-ink">{ok.length}</span> successful card payments</>} />
        <StatCard label="Approval rate" value={`${finished.length ? ((ok.length / finished.length) * 100).toFixed(1) : 0}%`} icon={CheckCircle2} tone="success" meta="Declines: frozen card, no balance, limits" />
        <StatCard label="Live merchants" value={formatNumber(live.length)} icon={Store} tone="info" meta={<><span className="font-medium text-ink">{pendingKyb.length}</span> waiting for KYB review</>} />
        <StatCard label="Open disputes" value={formatNumber(openDisputes.length)} icon={MessageSquareWarning} tone="warning" meta={<>{formatMoney(openDisputes.reduce((s, d) => s + d.amount, 0))} in question</>} />
      </div>

      <Card flush>
        <Tabs value={tab} onChange={(v) => setParams(v === "payments" ? {} : { tab: v }, { replace: true })}
          items={[
            { value: "payments", label: "Payments", count: orders.length },
            { value: "merchants", label: "Merchants", count: merchants.length },
            { value: "disputes", label: "Disputes", count: openDisputes.length },
          ]} />
        {tab === "payments" ? <Payments /> : tab === "merchants" ? <Merchants /> : <Disputes />}
      </Card>
      <p className="flex items-start gap-2 rounded-sm border border-line bg-surface px-3.5 py-3 text-caption leading-relaxed text-muted"><ExternalLink className="mt-0.5 size-3.5 shrink-0" /> Users pay by scanning a merchant QR with a TizoPay card. Card limits and controls from Virtual Cards apply.</p>
    </>
  )
}
