import { useState } from "react"
import { Link } from "react-router-dom"
import { ChevronLeft, ChevronRight, ExternalLink, RefreshCw, Undo2, XCircle } from "lucide-react"
import Modal, { ModalSection } from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import Avatar from "@/components/ui/Avatar"
import StatusBadge from "@/components/ui/StatusBadge"
import DetailList from "@/components/ui/DetailList"
import Timeline from "@/components/ui/Timeline"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { useApprovalsStore } from "@/store/approvals.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney } from "@/utils/format"

export const REFUND_APPROVAL_USD = 1000
const plus = (iso, s) => new Date(new Date(iso).getTime() + s * 1000).toISOString()

/**
 * Shared order view for every service (Recharge, Vouchers, Travel, Hotels, Shopping).
 *   order     { id, userId, userName, status, amount, currency, paidUsd, createdAt, failureReason, providerRef, refundedAt }
 *   title     big line in the header (e.g. "Jio · ₹479")
 *   details   DetailList items specific to the service
 *   onUpdate  (id, data) => void
 *   onRetry   async (order) => data | null   - re-checks status with the provider
 */
export default function ServiceOrderModal({ order: o, title, subtitle, details, queue = [], onNavigate, onClose, onUpdate, onRetry, service }) {
  const addApproval = useApprovalsStore((s) => s.add)
  const me = useAuthStore((s) => s.user?.name)
  const [confirm, setConfirm] = useState(null) // refund
  const [checking, setChecking] = useState(false)
  const idx = queue.indexOf(o.id)
  const prev = queue[idx - 1]
  const next = queue[idx + 1]
  const done = ["Success", "Delivered", "Confirmed", "Completed", "Shipped"].includes(o.status)
  const canRefund = done || ["Failed", "Pending", "Cancelled", "Returned"].includes(o.status)
  const needsApproval = o.paidUsd > REFUND_APPROVAL_USD

  const retry = async () => {
    setChecking(true)
    const data = await onRetry(o)
    setChecking(false)
    if (data) { onUpdate(o.id, data); toast.success("Status updated", `${o.id} · ${data.status}`) }
    else toast.info("Still pending", "The provider hasn't confirmed yet. Try again in a few minutes.")
  }
  const refund = async ({ reason, note }) => {
    await new Promise((r) => setTimeout(r, 500)) // TODO: API
    const why = [reason && reason !== "other" ? reason : null, note].filter(Boolean).join(" · ")
    if (needsApproval) {
      addApproval({ type: "refund", maker: me, amount: o.paidUsd, note: why, title: `Refund ${formatMoney(o.paidUsd)} to ${o.userName} · ${service} ${o.id}`, changes: [{ field: "status", from: o.status, to: "Refunded" }] })
      toast.info("Sent for approval", "Refunds over $1,000 need a second admin")
    } else {
      onUpdate(o.id, { status: "Refunded", refundedAt: new Date().toISOString(), refundReason: why })
      toast.success("Refunded", `${formatMoney(o.paidUsd)} back to ${o.userName}'s wallet`)
    }
  }

  const timeline = [
    ...(o.refundedAt ? [{ title: "Refunded to wallet", text: o.refundReason, time: o.refundedAt, tone: "info" }] : []),
    ...(done || o.status === "Refunded" ? [{ title: "Confirmed by provider", text: o.providerRef, time: plus(o.createdAt, 6), tone: "success" }] : []),
    ...(o.status === "Failed" ? [{ title: "Failed", text: o.failureReason, time: plus(o.createdAt, 20), tone: "danger" }] : []),
    ...(o.status === "Pending" ? [{ title: "Waiting for provider", text: "No final status yet", time: plus(o.createdAt, 2), tone: "warning" }] : []),
    { title: "Paid from wallet", text: formatMoney(o.paidUsd), time: o.createdAt, tone: "neutral" },
  ]

  return (
    <>
      <Modal
        open
        onClose={onClose}
        size="lg"
        header={
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Avatar name={o.userName} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate">{title}</h2>
                <StatusBadge status={o.status} />
              </div>
              <p className="truncate text-caption text-muted">{o.id} · {o.userName} · {formatDate(o.createdAt)}</p>
            </div>
            {queue.length > 1 && (
              <div className="ml-auto hidden items-center gap-1 sm:flex">
                <span className="mr-2 text-caption text-muted tabular">{idx + 1} of {queue.length}</span>
                <Button variant="secondary" size="icon" className="size-control-sm" disabled={!prev} onClick={() => onNavigate(prev)} aria-label="Previous"><ChevronLeft className="size-4" /></Button>
                <Button variant="secondary" size="icon" className="size-control-sm" disabled={!next} onClick={() => onNavigate(next)} aria-label="Next"><ChevronRight className="size-4" /></Button>
              </div>
            )}
          </div>
        }
        footerStart={<Link to={`/users/${o.userId}`} className="flex items-center gap-1.5 text-body-strong text-secondary hover:text-ink"><ExternalLink className="size-4" /> View user</Link>}
        footer={
          <>
            {o.status === "Pending" && <Button variant="secondary" icon={RefreshCw} loading={checking} onClick={retry}>Check status</Button>}
            {canRefund && <Button variant={done ? "danger-soft" : "primary"} icon={Undo2} onClick={() => setConfirm("refund")}>Refund</Button>}
            {!canRefund && <Button variant="secondary" onClick={onClose}>Close</Button>}
          </>
        }
      >
        <div className="flex flex-col gap-section">
          {subtitle}
          {o.status === "Failed" && (
            <div className="flex gap-3 rounded-sm bg-danger-bg px-4 py-3 text-body text-danger-text">
              <XCircle className="mt-0.5 size-4 shrink-0" /> <span><span className="font-medium">Failed:</span> {o.failureReason}. The user's money is still taken until you refund.</span>
            </div>
          )}
          <ModalSection title="Order"><DetailList items={details} /></ModalSection>
          <ModalSection title="Payment">
            <DetailList items={[
              { label: "Paid from wallet", value: <span className="font-medium tabular">{formatMoney(o.paidUsd)}</span> },
              { label: "Commission earned", value: o.commission != null ? formatMoney(o.commission) : "—" },
              { label: "Provider reference", value: o.providerRef || "—", copy: o.providerRef || undefined, mono: true, full: true },
            ]} />
          </ModalSection>
          <ModalSection title="Timeline"><Timeline items={timeline} /></ModalSection>
        </div>
      </Modal>

      <ConfirmModal
        open={confirm === "refund"}
        onClose={() => setConfirm(null)}
        tone={done ? "danger" : "info"}
        icon={Undo2}
        title={`Refund ${formatMoney(o.paidUsd)}?`}
        description={`The money goes back to ${o.userName}'s TizoPay wallet.`}
        impact={[
          done ? "The provider already delivered this - TizoPay takes the loss unless the provider reverses it" : "Do this only after the provider confirms it failed",
          needsApproval ? "Over $1,000: a second admin must approve" : "Refund is instant",
        ]}
        reasons={[
          { value: "Provider confirmed failure", label: "Provider confirmed failure" },
          { value: "Stuck pending over 24h", label: "Stuck pending over 24h" },
          { value: "Wrong number / account", label: "Wrong number / account (goodwill)" },
          { value: "Duplicate payment", label: "Duplicate payment" },
        ]}
        confirmLabel={needsApproval ? "Send for approval" : "Refund"}
        onConfirm={refund}
      />
    </>
  )
}
