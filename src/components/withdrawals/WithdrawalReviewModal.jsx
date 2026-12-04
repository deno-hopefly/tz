import { useState } from "react"
import { Link } from "react-router-dom"
import { AlertTriangle, Bitcoin, CheckCircle2, CircleCheck, Clock, CreditCard, ExternalLink, Info, Landmark, Send, User, XCircle } from "lucide-react"
import Modal, { ModalSection, ModalStats } from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import StatusBadge from "@/components/ui/StatusBadge"
import DetailList from "@/components/ui/DetailList"
import Timeline from "@/components/ui/Timeline"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { DUAL_APPROVAL_LIMIT } from "@/data/withdrawals.mock"
import { useWithdrawalsStore } from "@/store/withdrawals.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney } from "@/utils/format"
import { cn } from "@/utils/cn"
import { RiskBadge } from "./withdrawalUi"

const REJECT_REASONS = [
  { value: "Suspicious activity", label: "Suspicious activity" },
  { value: "Destination not verified", label: "Destination not verified" },
  { value: "Name mismatch on bank account", label: "Name mismatch on bank account" },
  { value: "KYC incomplete", label: "KYC incomplete" },
  { value: "Requested by user", label: "Requested by user" },
]
const FAIL_REASONS = [
  { value: "Bank rejected the transfer", label: "Bank rejected the transfer" },
  { value: "Invalid account details", label: "Invalid account details" },
  { value: "Blockchain transaction failed", label: "Blockchain transaction failed" },
]

function timeline(w) {
  const items = [{ title: "Requested", text: `${formatMoney(w.amount, w.currency)} by ${w.userName}`, time: w.requestedAt, tone: "neutral" }]
  w.approvals.forEach((a, i) => items.push({ title: `Approval ${i + 1}`, text: `${a.by} · ${a.role}`, time: a.at, tone: "success" }))
  if (["Processing", "Completed", "Failed"].includes(w.status)) items.push({ title: "Sent for payout", text: w.method === "crypto" ? "Blockchain network" : "Bank transfer (SWIFT)", time: w.approvals.at(-1)?.at, tone: "info" })
  if (w.status === "Completed") items.push({ title: "Completed", text: w.txHash ? `Tx ${w.txHash.slice(0, 18)}…` : "Funds received by bank", time: w.completedAt || w.approvals.at(-1)?.at, tone: "success" })
  if (w.status === "Failed") items.push({ title: "Failed · funds returned", text: w.failure, time: w.failedAt || w.approvals.at(-1)?.at, tone: "danger" })
  if (w.rejection) items.push({ title: "Rejected · funds returned", text: `${w.rejection.reason} · ${w.rejection.by}`, time: w.rejection.at, tone: "danger" })
  return items.reverse()
}

/** One status row - same look for risk signals and approvals. */
function Row({ icon: Icon, tone, title, text, dashed }) {
  return (
    <div className={cn("flex items-center gap-3 rounded-sm border px-3 py-2.5", dashed ? "border-dashed border-line-strong" : "border-line")}>
      <Icon className={cn("size-5 shrink-0", tone)} strokeWidth={1.75} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-body-strong">{title}</p>
        <p className="truncate text-caption text-muted">{text}</p>
      </div>
    </div>
  )
}

/** Review one withdrawal: risk, destination, maker-checker approvals, decision. */
export default function WithdrawalReviewModal({ id, queue, onNavigate, onClose }) {
  const w = useWithdrawalsStore((s) => s.withdrawals.find((x) => x.id === id))
  const update = useWithdrawalsStore((s) => s.update)
  const admin = useAuthStore((s) => s.user)
  const [confirm, setConfirm] = useState(null) // approve | reject | complete | fail
  if (!w) return null

  const needsTwo = w.amount >= DUAL_APPROVAL_LIMIT
  const required = needsTwo ? 2 : 1
  const iApproved = w.approvals.some((a) => a.by === admin?.name)
  const canDecide = w.status === "Pending review" || w.status === "Awaiting 2nd approval"
  const blockedByMakerChecker = w.status === "Awaiting 2nd approval" && iApproved

  const idx = queue.indexOf(w.id)
  const prev = queue[idx - 1]
  const next = queue[idx + 1]
  const goNext = () => (next ? onNavigate(next) : onClose())

  const net = w.amount - w.fee
  const now = () => new Date().toISOString()
  const wait = () => new Promise((r) => setTimeout(r, 500)) // TODO: API

  const approve = async () => {
    await wait()
    const approvals = [...w.approvals, { by: admin?.name, role: admin?.role, at: now() }]
    const done = approvals.length >= required
    update(w.id, () => ({ approvals, status: done ? "Processing" : "Awaiting 2nd approval" }))
    toast.success(done ? "Withdrawal approved" : "First approval saved", done ? `${formatMoney(w.amount, w.currency)} sent for payout.` : "Another admin must approve before payout.")
    goNext()
  }
  const reject = async ({ reason, note }) => {
    await wait()
    update(w.id, () => ({ status: "Rejected", rejection: { reason: [reason === "other" ? "Other" : reason, note].filter(Boolean).join(" · "), by: admin?.name, at: now() } }))
    toast.success("Withdrawal rejected", `${formatMoney(w.amount, w.currency)} returned to ${w.userName}'s wallet.`)
    goNext()
  }
  const complete = async () => {
    await wait()
    update(w.id, () => ({ status: "Completed", completedAt: now() }))
    toast.success("Marked as completed")
  }
  const fail = async ({ reason, note }) => {
    await wait()
    update(w.id, () => ({ status: "Failed", failure: [reason === "other" ? "Other" : reason, note].filter(Boolean).join(" · "), failedAt: now() }))
    toast.success("Marked as failed", "Funds returned to the user's wallet.")
  }

  return (
    <>
      <Modal
        open
        onClose={onClose}
        size="lg"
        avatar={w.userName}
        title="Withdrawal details"
        badges={<StatusBadge status={w.status} />}
        subtitle={`${w.userName} · ${w.id} · ${formatDate(w.requestedAt)}`}
        nav={{ index: idx, total: queue.length, onPrev: prev && (() => onNavigate(prev)), onNext: next && (() => onNavigate(next)) }}
        footerStart={
          <Link to={`/users/${w.userId}`} className="flex h-control items-center justify-center gap-2 rounded-pill bg-subtle px-5 text-body-strong text-ink transition-colors hover:bg-line">
            <ExternalLink className="size-4" /> View user
          </Link>
        }
        footer={
          canDecide ? (
            <>
              <Button variant="danger-soft" icon={XCircle} onClick={() => setConfirm("reject")}>Reject</Button>
              <Button variant="success" icon={CheckCircle2} disabled={blockedByMakerChecker} onClick={() => setConfirm("approve")}>
                {needsTwo && w.approvals.length === 0 ? "Approve (1 of 2)" : "Approve"}
              </Button>
            </>
          ) : w.status === "Processing" ? (
            <>
              <Button variant="danger-soft" icon={XCircle} onClick={() => setConfirm("fail")}>Mark failed</Button>
              <Button icon={Send} onClick={() => setConfirm("complete")}>Mark completed</Button>
            </>
          ) : (
            <Button variant="secondary" onClick={onClose}>Close</Button>
          )
        }
      >
        <div className="flex flex-col gap-section">
          {blockedByMakerChecker && (
            <div className="flex gap-3 rounded-sm bg-info-bg px-4 py-3 text-body text-info-text">
              <Info className="mt-0.5 size-4 shrink-0" />
              You gave the first approval. A different admin must give the second approval.
            </div>
          )}
          {w.status === "Failed" && <div className="rounded-sm bg-danger-bg px-4 py-3 text-body text-danger-text"><span className="font-medium">Failed:</span> {w.failure}</div>}
          {w.rejection && <div className="rounded-sm bg-danger-bg px-4 py-3 text-body text-danger-text"><span className="font-medium">Rejected:</span> {w.rejection.reason}</div>}

          <ModalStats
            items={[
              { label: "Amount", value: formatMoney(w.amount, w.currency) },
              { label: "Fee", value: formatMoney(w.fee, w.currency) },
              { label: "User receives", value: formatMoney(net, w.currency) },
            ]}
          />

          <div className="grid gap-section md:grid-cols-2">
            <ModalSection title="Risk check" action={<RiskBadge risk={w.risk} score={w.riskScore} />}>
              <div className="flex flex-col gap-2">
                {w.flags.length ? (
                  w.flags.map((f) => (
                    <Row key={f} icon={AlertTriangle} tone="text-warning-text" title={f} text="Review before approving" />
                  ))
                ) : (
                  <Row icon={CircleCheck} tone="text-success-text" title="No risk signals" text="All automatic checks passed" />
                )}
              </div>
            </ModalSection>

            <ModalSection title="Approvals" action={<span className="text-caption text-muted tabular">{w.approvals.length} of {required} done</span>}>
              <div className="flex flex-col gap-2">
                {Array.from({ length: required }, (_, i) => {
                  const a = w.approvals[i]
                  return a ? (
                    <Row key={i} icon={CheckCircle2} tone="text-success-text" title={a.by} text={`${a.role} · ${formatDate(a.at)}`} />
                  ) : (
                    <Row key={i} icon={Clock} tone="text-muted" title={`Approval ${i + 1}`} text="Waiting for an admin" dashed />
                  )
                })}
                {needsTwo && <p className="text-caption text-muted">Amounts of {formatMoney(DUAL_APPROVAL_LIMIT)} or more need two different admins.</p>}
              </div>
            </ModalSection>
          </div>

          <ModalSection title="Destination" action={<span className="flex items-center gap-1.5 text-caption text-muted">{w.method === "crypto" ? <Bitcoin className="size-3.5" /> : <Landmark className="size-3.5" />}{w.method === "crypto" ? "Crypto wallet" : "Bank transfer"}</span>}>
            <DetailList
              items={
                w.method === "crypto"
                  ? [
                      { label: "Asset", value: "USDT" },
                      { label: "Network", value: w.destination.network },
                      { label: "Wallet address", value: w.destination.address, copy: w.destination.address, mono: true, full: true },
                      ...(w.txHash ? [{ label: "Tx hash", value: w.txHash, copy: w.txHash, mono: true, full: true }] : []),
                    ]
                  : [
                      { label: "Bank", value: w.destination.bank },
                      { label: "Account holder", value: w.destination.holder, icon: User },
                      { label: "Account number", value: w.destination.account, copy: w.destination.account, mono: true, icon: CreditCard },
                      { label: "SWIFT / IFSC", value: w.destination.swift, copy: w.destination.swift, mono: true },
                    ]
              }
            />
          </ModalSection>

          <ModalSection title="User snapshot">
            <DetailList
              items={[
                { label: "User", value: `${w.userName} (${w.userId})` },
                { label: "KYC", value: <StatusBadge status={w.kyc} /> },
                { label: "Wallet balance before", value: formatMoney(w.balance, w.currency) },
                { label: "Account age", value: `${w.accountAgeDays} days` },
                { label: "Previous withdrawals", value: w.previousWithdrawals },
                { label: "Email", value: w.userEmail },
              ]}
            />
          </ModalSection>

          <ModalSection title="Timeline">
            <Timeline items={timeline(w)} />
          </ModalSection>
        </div>
      </Modal>

      <ConfirmModal
        open={confirm === "approve"}
        onClose={() => setConfirm(null)}
        tone="success"
        icon={CheckCircle2}
        title={needsTwo && w.approvals.length === 0 ? "Give first approval?" : "Approve withdrawal?"}
        description={`${formatMoney(net, w.currency)} will be paid to ${w.method === "crypto" ? "the USDT address" : w.destination.bank}.`}
        impact={
          needsTwo && w.approvals.length === 0
            ? ["Status changes to Awaiting 2nd approval", "Another admin must approve before payout"]
            : ["Payout is sent to the provider now", "The user is notified", ...(w.risk === "High" ? ["This request is HIGH risk - check the flags"] : [])]
        }
        confirmLabel="Approve"
        onConfirm={approve}
      />
      <ConfirmModal
        open={confirm === "reject"}
        onClose={() => setConfirm(null)}
        tone="danger"
        icon={XCircle}
        title="Reject withdrawal?"
        description={`${formatMoney(w.amount, w.currency)} will be returned to ${w.userName}'s wallet.`}
        reasons={REJECT_REASONS}
        confirmLabel="Reject"
        onConfirm={reject}
      />
      <ConfirmModal
        open={confirm === "complete"}
        onClose={() => setConfirm(null)}
        tone="success"
        icon={Send}
        title="Mark as completed?"
        description="Use this only after the bank / blockchain confirmed the payout."
        confirmLabel="Mark completed"
        onConfirm={complete}
      />
      <ConfirmModal
        open={confirm === "fail"}
        onClose={() => setConfirm(null)}
        tone="danger"
        icon={XCircle}
        title="Mark as failed?"
        description={`${formatMoney(w.amount, w.currency)} will be returned to the user's wallet.`}
        reasons={FAIL_REASONS}
        confirmLabel="Mark failed"
        onConfirm={fail}
      />
    </>
  )
}
