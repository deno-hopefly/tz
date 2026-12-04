import { useState } from "react"
import { Link } from "react-router-dom"
import { Ban, ExternalLink, RefreshCw, RotateCcw, Search } from "lucide-react"
import Modal, { ModalSection } from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import StatusBadge from "@/components/ui/StatusBadge"
import DetailList from "@/components/ui/DetailList"
import Timeline from "@/components/ui/Timeline"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { TXN_TYPES } from "@/data/transactions.mock"
import { useTransactionsStore } from "@/store/transactions.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney } from "@/utils/format"
import { TxnAmount, TxnType } from "./txnUi"

const plus = (iso, min) => new Date(new Date(iso).getTime() + min * 60000).toISOString()

function buildTimeline(t) {
  const items = [{ title: "Initiated", text: `By ${t.userName} from the app`, time: t.date, tone: "neutral" }]
  if (t.status !== "Pending") items.push({ title: "Sent to provider", text: t.provider, time: plus(t.date, 1), tone: "info" })
  if (t.status === "Completed") items.push({ title: "Completed", text: `Provider ref ${t.providerRef}`, time: plus(t.date, 2), tone: "success" })
  if (t.status === "Failed") items.push({ title: "Failed", text: t.failureReason, time: plus(t.date, 2), tone: "danger" })
  if (t.status === "Refunded") items.push({ title: "Refunded", text: t.refundNote, time: t.refundedAt, tone: "warning" })
  if (t.status === "Cancelled") items.push({ title: "Cancelled by admin", text: t.refundNote, time: t.refundedAt, tone: "danger" })
  return items.reverse()
}

const REFUND_REASONS = [
  { value: "service", label: "Service not delivered" },
  { value: "duplicate", label: "Duplicate charge" },
  { value: "cancelled", label: "Booking / order cancelled" },
  { value: "goodwill", label: "Goodwill gesture" },
]
const CANCEL_REASONS = [
  { value: "stuck", label: "Stuck at provider" },
  { value: "user", label: "Requested by user" },
  { value: "risk", label: "Risk / fraud check" },
]

/** Details of one transaction + admin actions (refund, retry, cancel). */
export default function TransactionModal({ txnId, onClose, showUserLink = true }) {
  const txn = useTransactionsStore((s) => s.transactions.find((t) => t.id === txnId))
  const { update, add } = useTransactionsStore()
  const admin = useAuthStore((s) => s.user)
  const [confirm, setConfirm] = useState(null) // refund | cancel
  if (!txn) return null

  const type = TXN_TYPES[txn.type]
  const net = txn.direction === "in" ? txn.amount - txn.fee : txn.amount + txn.fee
  const canRefund = txn.status === "Completed" && txn.direction === "out" && txn.type !== "withdraw"
  const canCancel = txn.status === "Pending" || txn.status === "Processing"
  const canRetry = txn.status === "Failed"

  const doRefund = async ({ reason, note }) => {
    await new Promise((r) => setTimeout(r, 500)) // TODO: API
    const label = REFUND_REASONS.find((r) => r.value === reason)?.label || "Other"
    const refundNote = `${label}${note ? ` · ${note}` : ""} · by ${admin?.name}`
    update(txn.id, { status: "Refunded", refundNote, refundedAt: new Date().toISOString() })
    add({
      ...txn, id: `TXN-${Math.floor(Math.random() * 90000) + 10000}`, type: "refund", direction: "in", fee: 0,
      status: "Completed", date: new Date().toISOString(), description: `Refund of ${txn.id}`, failureReason: null,
    })
    toast.success("Refund issued", `${formatMoney(txn.amount, txn.currency)} returned to ${txn.userName}'s wallet.`)
  }
  const doCancel = async ({ reason, note }) => {
    await new Promise((r) => setTimeout(r, 500))
    const label = CANCEL_REASONS.find((r) => r.value === reason)?.label || "Other"
    update(txn.id, { status: "Cancelled", refundNote: `${label}${note ? ` · ${note}` : ""} · by ${admin?.name}`, refundedAt: new Date().toISOString() })
    toast.success("Transaction cancelled", "Funds were released back to the user.")
  }
  const doRetry = () => {
    update(txn.id, { status: "Processing", failureReason: null })
    toast.info("Retry sent", `${txn.id} was sent to ${txn.provider} again.`)
  }

  return (
    <>
      <Modal
        open
        onClose={onClose}
        size="lg"
        header={
          <div className="flex min-w-0 flex-1 items-center justify-between gap-4">
            <TxnType txn={txn} />
            <div className="flex flex-col items-end gap-1">
              <TxnAmount txn={txn} className="text-h2" />
              <StatusBadge status={txn.status} />
            </div>
          </div>
        }
        footerStart={
          showUserLink && (
            <Link to={`/users/${txn.userId}`} className="flex items-center gap-1.5 text-body-strong text-secondary hover:text-ink">
              <ExternalLink className="size-4" /> View user
            </Link>
          )
        }
        footer={
          <>
            {canCancel && <Button variant="secondary" icon={Search} onClick={() => toast.info("Status checked", `${txn.provider}: still processing.`)}>Check status</Button>}
            {canCancel && <Button variant="danger-soft" icon={Ban} onClick={() => setConfirm("cancel")}>Cancel</Button>}
            {canRetry && <Button icon={RefreshCw} onClick={doRetry}>Retry</Button>}
            {canRefund && <Button variant="danger-soft" icon={RotateCcw} onClick={() => setConfirm("refund")}>Refund</Button>}
            {!canCancel && !canRetry && !canRefund && <Button variant="secondary" onClick={onClose}>Close</Button>}
          </>
        }
      >
        <div className="flex flex-col gap-section">
          {txn.status === "Failed" && (
            <div className="rounded-sm bg-danger-bg px-4 py-3 text-body text-danger-text">
              <span className="font-medium">Failed:</span> {txn.failureReason}
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            {[
              ["Amount", formatMoney(txn.amount, txn.currency)],
              ["Fee", formatMoney(txn.fee, txn.currency)],
              [txn.direction === "in" ? "Credited" : "Total debited", formatMoney(net, txn.currency)],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1 rounded-sm bg-subtle px-4 py-3">
                <span className="text-caption text-muted">{k}</span>
                <span className="text-h3 tabular">{v}</span>
              </div>
            ))}
          </div>

          <ModalSection title="Details">
            <DetailList
              items={[
                { label: "Transaction ID", value: txn.id, copy: txn.id, mono: true },
                { label: "Type", value: `${type.label} · ${type.category}` },
                { label: "User", value: `${txn.userName} (${txn.userId})` },
                { label: "Description", value: txn.description },
                { label: "Date", value: formatDate(txn.date) },
                { label: "Currency", value: txn.currency },
                { label: "Provider", value: txn.provider },
                { label: "Provider reference", value: txn.providerRef, copy: txn.providerRef, mono: true },
                ...(txn.txHash ? [{ label: "Blockchain tx hash", value: txn.txHash, copy: txn.txHash, mono: true, full: true }] : []),
              ]}
            />
          </ModalSection>

          <ModalSection title="Timeline">
            <Timeline items={buildTimeline(txn)} />
          </ModalSection>
        </div>
      </Modal>

      <ConfirmModal
        open={confirm === "refund"}
        onClose={() => setConfirm(null)}
        tone="danger"
        icon={RotateCcw}
        title="Refund this transaction?"
        description={`${formatMoney(txn.amount, txn.currency)} will be returned to ${txn.userName}'s wallet.`}
        impact={["A refund transaction is added to the ledger", "The user is notified", "This can't be undone"]}
        reasons={REFUND_REASONS}
        confirmLabel="Issue refund"
        onConfirm={doRefund}
      />
      <ConfirmModal
        open={confirm === "cancel"}
        onClose={() => setConfirm(null)}
        tone="danger"
        icon={Ban}
        title="Cancel this transaction?"
        description="The request to the provider is stopped and held funds are released."
        reasons={CANCEL_REASONS}
        confirmLabel="Cancel transaction"
        onConfirm={doCancel}
      />
    </>
  )
}
