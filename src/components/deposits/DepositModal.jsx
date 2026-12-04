import { useState } from "react"
import { Link } from "react-router-dom"
import { AlertTriangle, CheckCircle2, ExternalLink, RefreshCw, Undo2 } from "lucide-react"
import Modal, { ModalSection, ModalStats } from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import StatusBadge from "@/components/ui/StatusBadge"
import DetailList from "@/components/ui/DetailList"
import Timeline from "@/components/ui/Timeline"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { useDepositsStore } from "@/store/deposits.store"
import { useTransactionsStore } from "@/store/transactions.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney } from "@/utils/format"
import { cn } from "@/utils/cn"
import { Confirmations } from "./depositUi"

const RETURN_REASONS = [
  { value: "Sender does not match the user", label: "Sender does not match the user" },
  { value: "Suspected third-party payment", label: "Suspected third-party payment" },
  { value: "Can't identify the user", label: "Can't identify the user" },
  { value: "AML / compliance concern", label: "AML / compliance concern" },
]
const plus = (iso, min) => new Date(new Date(iso).getTime() + min * 60000).toISOString()

function timeline(d) {
  const items = [{ title: d.method === "bank" ? "Bank transfer received" : d.method === "crypto" ? "Detected on blockchain" : "Card payment started", text: formatMoney(d.received, d.currency), time: d.createdAt, tone: "neutral" }]
  if (d.status === "Confirming") items.push({ title: "Waiting for confirmations", text: `${d.source.confirmations} of ${d.source.required}`, time: plus(d.createdAt, 3), tone: "info" })
  if (d.status === "Needs review") items.push({ title: "Sent to manual review", text: d.issue, time: plus(d.createdAt, 1), tone: "warning" })
  if (d.status === "Completed") items.push({ title: "Wallet credited", text: d.creditedBy ? `Manually by ${d.creditedBy}${d.creditNote ? ` · ${d.creditNote}` : ""}` : "Automatically", time: d.creditedAt || plus(d.createdAt, 4), tone: "success" })
  if (d.status === "Failed") items.push({ title: "Payment failed", text: d.source.failure, time: plus(d.createdAt, 1), tone: "danger" })
  if (d.status === "Expired") items.push({ title: "Expired", text: "No matching transfer within 72h", time: plus(d.createdAt, 72 * 60), tone: "neutral" })
  if (d.status === "Returned") items.push({ title: "Returned to sender", text: d.returnReason, time: d.returnedAt, tone: "danger" })
  return items.reverse()
}

/** Deposit details + manual credit / return for bank transfers that didn't auto-match. */
export default function DepositModal({ id, queue = [], onNavigate, onClose }) {
  const d = useDepositsStore((s) => s.deposits.find((x) => x.id === id))
  const update = useDepositsStore((s) => s.update)
  const addTxn = useTransactionsStore((s) => s.add)
  const admin = useAuthStore((s) => s.user)
  const [confirm, setConfirm] = useState(null) // credit | return
  if (!d) return null

  const idx = queue.indexOf(d.id)
  const prev = queue[idx - 1]
  const next = queue[idx + 1]
  const goNext = () => (next ? onNavigate(next) : onClose())
  const credited = d.received - d.fee
  const mismatch = d.received !== d.expected
  const now = () => new Date().toISOString()

  const credit = async ({ reason, note }) => {
    await new Promise((r) => setTimeout(r, 500)) // TODO: API
    update(d.id, { status: "Completed", creditedBy: admin?.name, creditNote: [reason && reason !== "other" ? reason : null, note].filter(Boolean).join(" · "), creditedAt: now() })
    addTxn({
      id: `TXN-${Math.floor(Math.random() * 90000) + 10000}`, type: "deposit", userId: d.userId, userName: d.userName,
      description: `${d.source.bank} · manual credit`, amount: d.received, fee: d.fee, currency: d.currency, direction: "in",
      status: "Completed", date: now(), provider: "TizoPay Ledger", providerRef: d.id, txHash: null, failureReason: null,
    })
    toast.success("Wallet credited", `${formatMoney(credited, d.currency)} added to ${d.userName}'s wallet.`)
    goNext()
  }
  const giveBack = async ({ reason, note }) => {
    await new Promise((r) => setTimeout(r, 500))
    update(d.id, { status: "Returned", returnReason: [reason === "other" ? "Other" : reason, note, `by ${admin?.name}`].filter(Boolean).join(" · "), returnedAt: now() })
    toast.success("Deposit returned", "The bank transfer will be sent back to the sender.")
    goNext()
  }
  const refresh = () => {
    const c = Math.min(d.source.required, d.source.confirmations + 6)
    const done = c >= d.source.required
    update(d.id, { source: { ...d.source, confirmations: c }, ...(done ? { status: "Completed", creditedAt: now() } : {}) })
    toast.info(done ? "Confirmed & credited" : "Confirmations updated", `${c} of ${d.source.required} confirmations`)
  }

  const sourceItems = {
    crypto: [
      { label: "Network", value: `USDT · ${d.source.network}` },
      { label: "Confirmations", value: <Confirmations source={d.source} compact /> },
      { label: "From address", value: d.source.from, copy: d.source.from, mono: true, full: true },
      { label: "Tx hash", value: d.source.txHash, copy: d.source.txHash, mono: true, full: true },
    ],
    bank: [
      { label: "Bank", value: d.source.bank },
      { label: "Sender account", value: d.source.account, mono: true },
      {
        label: "Sender name",
        value: <span className={cn(d.source.sender !== d.userName && "font-medium text-danger-text")}>{d.source.sender}</span>,
      },
      {
        label: "Reference",
        value: d.source.referenceSent
          ? <span className={cn("tabular", d.source.referenceSent !== d.reference && "text-danger-text")}>{d.source.referenceSent}</span>
          : <span className="font-medium text-danger-text">Missing</span>,
      },
    ],
    card: [
      { label: "Card", value: `${d.source.brand} •••• ${d.source.last4}` },
      { label: "Gateway reference", value: d.source.gatewayRef, copy: d.source.gatewayRef, mono: true },
    ],
  }[d.method]

  return (
    <>
      <Modal
        open
        onClose={onClose}
        size="lg"
        avatar={d.userName}
        title="Deposit details"
        badges={<><StatusBadge status={d.status} /></>}
        subtitle={`${d.userName} · ${d.id} · ${formatDate(d.createdAt)}`}
        nav={{ index: idx, total: queue.length, onPrev: prev && (() => onNavigate(prev)), onNext: next && (() => onNavigate(next)) }}
        footerStart={
          <Link to={`/users/${d.userId}`} className="flex h-control items-center justify-center gap-2 rounded-pill bg-subtle px-5 text-body-strong text-ink transition-colors hover:bg-line">
            <ExternalLink className="size-4" /> View user
          </Link>
        }
        footer={
          d.status === "Needs review" ? (
            <>
              <Button variant="danger-soft" icon={Undo2} onClick={() => setConfirm("return")}>Return to sender</Button>
              <Button icon={CheckCircle2} onClick={() => setConfirm("credit")}>Credit wallet</Button>
            </>
          ) : d.status === "Confirming" ? (
            <Button variant="secondary" icon={RefreshCw} onClick={refresh}>Refresh confirmations</Button>
          ) : (
            <Button variant="secondary" onClick={onClose}>Close</Button>
          )
        }
      >
        <div className="flex flex-col gap-section">
          {d.issue && d.status === "Needs review" && (
            <div className="flex gap-3 rounded-sm bg-warning-bg px-4 py-3 text-body text-warning-text">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span><span className="font-medium">Couldn't auto-match:</span> {d.issue}. Check the details before crediting.</span>
            </div>
          )}
          {d.status === "Failed" && <div className="rounded-sm bg-danger-bg px-4 py-3 text-body text-danger-text"><span className="font-medium">Failed:</span> {d.source.failure}</div>}

          <ModalStats
            items={[
              { label: "Expected", value: formatMoney(d.expected, d.currency) },
              { label: "Received", value: formatMoney(d.received, d.currency), tone: mismatch ? "warning" : undefined },
              { label: "To be credited", value: formatMoney(credited, d.currency) },
            ]}
          />

          <ModalSection title="Source" action={<span className="text-caption text-muted">{{ crypto: "Crypto wallet", bank: "Bank transfer", card: "Card payment" }[d.method]}</span>}>
            <DetailList items={sourceItems} />
          </ModalSection>

          <ModalSection title="Matching">
            <DetailList
              items={[
                { label: "User", value: `${d.userName} (${d.userId})` },
                { label: "Expected reference", value: d.reference, copy: d.reference, mono: true },
                { label: "KYC", value: <StatusBadge status={d.kyc} /> },
                { label: "Fee", value: formatMoney(d.fee, d.currency) },
              ]}
            />
          </ModalSection>

          <ModalSection title="Timeline">
            <Timeline items={timeline(d)} />
          </ModalSection>
        </div>
      </Modal>

      <ConfirmModal
        open={confirm === "credit"}
        onClose={() => setConfirm(null)}
        tone="success"
        icon={CheckCircle2}
        title="Credit this deposit?"
        description={`${formatMoney(credited, d.currency)} will be added to ${d.userName}'s wallet.`}
        impact={[
          mismatch ? `Received amount (${formatMoney(d.received, d.currency)}) is credited, not the expected amount` : "Full amount is credited",
          "A deposit transaction is added to the ledger",
          "The user is notified",
        ]}
        reasons={[
          { value: "Verified with bank statement", label: "Verified with bank statement" },
          { value: "User confirmed via support", label: "User confirmed via support" },
          { value: "Reference matched manually", label: "Reference matched manually" },
        ]}
        confirmLabel="Credit wallet"
        onConfirm={credit}
      />
      <ConfirmModal
        open={confirm === "return"}
        onClose={() => setConfirm(null)}
        tone="danger"
        icon={Undo2}
        title="Return this deposit?"
        description="The money is sent back to the sender's bank account. The user's wallet is not credited."
        reasons={RETURN_REASONS}
        confirmLabel="Return to sender"
        onConfirm={giveBack}
      />
    </>
  )
}
