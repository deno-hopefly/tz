import { useState } from "react"
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Info, XCircle } from "lucide-react"
import Modal, { ModalSection } from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import Avatar from "@/components/ui/Avatar"
import StatusBadge from "@/components/ui/StatusBadge"
import DetailList from "@/components/ui/DetailList"
import Timeline from "@/components/ui/Timeline"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { APPROVAL_TYPES, EXPIRY_HOURS } from "@/data/approvals.mock"
import { useApprovalsStore } from "@/store/approvals.store"
import { useWalletsStore } from "@/store/wallets.store"
import { useFeesStore } from "@/store/fees.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney } from "@/utils/format"

const expiresAt = (r) => new Date(new Date(r.createdAt).getTime() + EXPIRY_HOURS * 3600000)

/** Second-admin review of a change someone else asked for. */
export default function ApprovalModal({ id, queue = [], onNavigate, onClose }) {
  const r = useApprovalsStore((s) => s.requests.find((x) => x.id === id))
  const decide = useApprovalsStore((s) => s.decide)
  const updateWallet = useWalletsStore((s) => s.update)
  const updateFee = useFeesStore((s) => s.update)
  const me = useAuthStore((s) => s.user?.name)
  const [confirm, setConfirm] = useState(null)
  if (!r) return null

  const idx = queue.indexOf(r.id)
  const prev = queue[idx - 1]
  const next = queue[idx + 1]
  const pending = r.status === "Pending"
  const own = r.maker === me

  const apply = () => {
    // what "approved" does for each type (mock); API does this server-side
    if (r.type === "fee" && r.payload) updateFee(r.payload.feeId, r.payload.values)
    if (r.type === "adjustment" && r.payload) {
      const { walletId, type, amount, reason } = r.payload
      updateWallet(walletId, (w) => {
        const bal = Math.round((w.balance + (type === "credit" ? amount : -amount)) * 100) / 100
        return { balance: bal, ledger: [{ id: `LED-${Date.now() % 1000000}`, label: `Manual ${type} · ${reason} · ${r.maker} + ${me}`, direction: type === "credit" ? "in" : "out", amount, balanceAfter: bal, at: new Date().toISOString() }, ...w.ledger] }
      })
    }
  }
  const onDecide = async ({ reason, note }) => {
    await new Promise((res) => setTimeout(res, 500)) // TODO: API
    const approved = confirm === "approve"
    if (approved) apply()
    decide(r.id, { status: approved ? "Approved" : "Rejected", decidedBy: me, decisionNote: [reason && reason !== "other" ? reason : null, note].filter(Boolean).join(" · ") })
    toast.success(approved ? "Approved" : "Rejected", r.title)
    next ? onNavigate(next) : onClose()
  }

  const timeline = [
    ...(r.decidedBy ? [{ title: `${r.status} by ${r.decidedBy}`, text: r.decisionNote, time: r.decidedAt, tone: r.status === "Approved" ? "success" : "danger" }] : []),
    ...(r.status === "Expired" ? [{ title: "Expired", text: `Not approved within ${EXPIRY_HOURS}h`, time: expiresAt(r).toISOString(), tone: "neutral" }] : []),
    { title: `Requested by ${r.maker}`, text: r.note, time: r.createdAt, tone: "info" },
  ]

  return (
    <>
      <Modal
        open
        onClose={onClose}
        size="lg"
        header={
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate">{APPROVAL_TYPES[r.type].label}</h2>
                <StatusBadge status={r.status} />
              </div>
              <p className="truncate text-caption text-muted">{r.id} · {APPROVAL_TYPES[r.type].module} · {formatDate(r.createdAt)}</p>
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
        footer={
          pending && !own ? (
            <>
              <Button variant="danger-soft" icon={XCircle} onClick={() => setConfirm("reject")}>Reject</Button>
              <Button icon={CheckCircle2} onClick={() => setConfirm("approve")}>Approve</Button>
            </>
          ) : (
            <Button variant="secondary" onClick={onClose}>Close</Button>
          )
        }
      >
        <div className="flex flex-col gap-section">
          {pending && own && (
            <div className="flex gap-3 rounded-sm bg-info-bg px-4 py-3 text-body text-info-text">
              <Info className="mt-0.5 size-4 shrink-0" /> You made this request. Another admin has to approve it.
            </div>
          )}

          <div className="flex flex-col gap-1 rounded-sm bg-subtle px-4 py-3">
            <p className="text-body-strong">{r.title}</p>
            {r.amount && <p className="text-h2 tabular">{formatMoney(r.amount)}</p>}
          </div>

          <ModalSection title="Change">
            <div className="overflow-hidden rounded-sm border border-line">
              {r.changes.map((c) => (
                <div key={c.field} className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 last:border-0">
                  <span className="w-32 shrink-0 text-caption text-muted">{c.field}</span>
                  <span className="rounded-sm bg-danger-bg px-2 py-0.5 font-mono text-caption text-danger-text line-through">{c.from}</span>
                  <ArrowRight className="size-4 text-muted" />
                  <span className="rounded-sm bg-success-bg px-2 py-0.5 font-mono text-caption text-success-text">{c.to}</span>
                </div>
              ))}
            </div>
          </ModalSection>

          <ModalSection title="Request">
            <div className="flex items-center gap-3 rounded-sm border border-line p-4">
              <Avatar name={r.maker} />
              <div className="min-w-0 flex-1">
                <p className="text-body-strong">{r.maker}</p>
                <p className="text-caption text-muted">Requested {formatDate(r.createdAt)}</p>
              </div>
            </div>
            <DetailList items={[
              { label: "Reason", value: r.note, full: true },
              { label: "Expires", value: pending ? formatDate(expiresAt(r)) : "—" },
              { label: "Module", value: APPROVAL_TYPES[r.type].module },
            ]} />
          </ModalSection>

          <ModalSection title="Timeline"><Timeline items={timeline} /></ModalSection>
        </div>
      </Modal>

      <ConfirmModal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        tone={confirm === "approve" ? "success" : "danger"}
        icon={confirm === "approve" ? CheckCircle2 : XCircle}
        title={confirm === "approve" ? "Approve this change?" : "Reject this change?"}
        description={confirm === "approve" ? `${r.title}. It goes live as soon as you approve.` : `${r.maker} is told it was rejected. Nothing changes.`}
        reasons={confirm === "approve"
          ? [{ value: "Checked and correct", label: "Checked and correct" }, { value: "Matches supporting documents", label: "Matches supporting documents" }]
          : [{ value: "Missing evidence", label: "Missing evidence" }, { value: "Amount is wrong", label: "Amount is wrong" }, { value: "Not allowed by policy", label: "Not allowed by policy" }]}
        confirmLabel={confirm === "approve" ? "Approve" : "Reject"}
        onConfirm={onDecide}
      />
    </>
  )
}
