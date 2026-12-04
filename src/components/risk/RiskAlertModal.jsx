import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowUpRight, CheckCircle2, ChevronLeft, ChevronRight, ExternalLink, Eye, Snowflake, XCircle } from "lucide-react"
import Modal, { ModalSection } from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import Avatar from "@/components/ui/Avatar"
import StatusBadge from "@/components/ui/StatusBadge"
import DetailList from "@/components/ui/DetailList"
import Timeline from "@/components/ui/Timeline"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { RiskBadge } from "@/components/withdrawals/withdrawalUi"
import { OPEN_STATUSES, riskLevel } from "@/data/risk.mock"
import { useRiskStore } from "@/store/risk.store"
import { useUsersStore } from "@/store/users.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney } from "@/utils/format"
import { cn } from "@/utils/cn"

const ACTIONS = {
  resolve: {
    tone: "success", icon: CheckCircle2, title: "Resolve this alert?", confirmLabel: "Resolve", status: "Resolved",
    description: "The activity was checked and action was taken (or none was needed).",
    reasons: [
      { value: "Source of funds verified", label: "Source of funds verified" },
      { value: "User confirmed the activity", label: "User confirmed the activity" },
      { value: "Account restricted", label: "Account restricted" },
    ],
  },
  dismiss: {
    tone: "info", icon: XCircle, title: "Dismiss as false positive?", confirmLabel: "Dismiss", status: "Dismissed",
    description: "The alert is closed. This helps tune the rule.",
    reasons: [
      { value: "Known regular payment", label: "Known regular payment" },
      { value: "Rule too strict", label: "Rule too strict for this user" },
      { value: "Duplicate alert", label: "Duplicate alert" },
    ],
  },
  escalate: {
    tone: "danger", icon: ArrowUpRight, title: "Escalate to compliance?", confirmLabel: "Escalate", status: "Escalated",
    description: "The compliance team reviews it and may file a suspicious activity report (SAR).",
    impact: ["Compliance officers are notified", "The alert can't be dismissed by support"],
    reasons: [
      { value: "Possible money laundering", label: "Possible money laundering" },
      { value: "Possible fraud", label: "Possible fraud" },
      { value: "Sanctions concern", label: "Sanctions concern" },
    ],
  },
  freeze: {
    tone: "info", icon: Snowflake, title: "Freeze this user?", confirmLabel: "Freeze user",
    description: "The user can log in but can't send, withdraw or pay until unfrozen.",
    impact: ["Outgoing transfers and withdrawals are blocked", "Cards are paused", "Incoming deposits still work"],
    reasons: [{ value: "Under investigation", label: "Under investigation" }, { value: "Suspected fraud", label: "Suspected fraud" }],
  },
}

/** Risk alert review: why it fired, evidence, user, decision. */
export default function RiskAlertModal({ id, queue = [], onNavigate, onClose }) {
  const a = useRiskStore((s) => s.alerts.find((x) => x.id === id))
  const update = useRiskStore((s) => s.update)
  const user = useUsersStore((s) => s.users.find((u) => u.id === a?.userId))
  const setUserStatus = useUsersStore((s) => s.setStatus)
  const me = useAuthStore((s) => s.user?.name)
  const [confirm, setConfirm] = useState(null)
  if (!a) return null

  const idx = queue.indexOf(a.id)
  const prev = queue[idx - 1]
  const next = queue[idx + 1]
  const open = OPEN_STATUSES.includes(a.status)
  const now = () => new Date().toISOString()
  const log = (title, tone) => (x) => [{ title, time: now(), tone }, ...x.history]

  const investigate = () => {
    update(a.id, (x) => ({ status: "Investigating", assignee: me, history: log(`${me} started investigating`, "info")(x) }))
    toast.info("Investigating", `${a.id} assigned to you`)
  }
  const act = async ({ reason, note }) => {
    await new Promise((r) => setTimeout(r, 500)) // TODO: API
    const text = [reason && reason !== "other" ? reason : null, note].filter(Boolean).join(" · ")
    if (confirm === "freeze") {
      setUserStatus(a.userId, "Frozen")
      update(a.id, (x) => ({ history: log(`${me} froze the user`, "info")(x) }))
      toast.success("User frozen", a.userName)
      return
    }
    const c = ACTIONS[confirm]
    update(a.id, (x) => ({ status: c.status, assignee: x.assignee || me, resolution: text, history: log(`${c.status} by ${me}`, c.tone)(x) }))
    toast.success(`Alert ${c.status.toLowerCase()}`, a.id)
    if (c.status !== "Escalated") next ? onNavigate(next) : onClose()
  }

  const c = confirm && ACTIONS[confirm]
  const timeline = [...a.history, { title: `${a.ruleName} rule fired`, text: `Score ${a.score}`, time: a.createdAt, tone: "danger" }]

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
                <h2 className="truncate">{a.ruleName}</h2>
                <RiskBadge risk={riskLevel(a.score)} score={a.score} />
                <StatusBadge status={a.status} />
              </div>
              <p className="truncate text-caption text-muted">{a.id} · {a.category} · {formatDate(a.createdAt)}</p>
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
        footerStart={
          <Link to={`/users/${a.userId}`} className="flex items-center gap-1.5 text-body-strong text-secondary hover:text-ink">
            <ExternalLink className="size-4" /> View user
          </Link>
        }
        footer={
          open ? (
            <>
              {user?.status === "Active" && <Button variant="info-soft" icon={Snowflake} onClick={() => setConfirm("freeze")}>Freeze user</Button>}
              {a.status === "New" && <Button variant="secondary" icon={Eye} onClick={investigate}>Investigate</Button>}
              {a.status !== "Escalated" && <Button variant="danger-soft" icon={ArrowUpRight} onClick={() => setConfirm("escalate")}>Escalate</Button>}
              {a.status !== "Escalated" && <Button variant="secondary" icon={XCircle} onClick={() => setConfirm("dismiss")}>Dismiss</Button>}
              <Button icon={CheckCircle2} onClick={() => setConfirm("resolve")}>Resolve</Button>
            </>
          ) : (
            <Button variant="secondary" onClick={onClose}>Close</Button>
          )
        }
      >
        <div className="flex flex-col gap-section">
          <div className={cn("flex flex-col gap-1 rounded-sm px-4 py-3", a.score >= 70 ? "bg-danger-bg text-danger-text" : "bg-warning-bg text-warning-text")}>
            <span className="text-body-strong">Why this fired</span>
            <span className="text-body">{a.summary}</span>
          </div>

          {a.resolution && !open && (
            <div className="rounded-sm bg-subtle px-4 py-3 text-body"><span className="font-medium">{a.status}:</span> {a.resolution}</div>
          )}

          <ModalSection title="User">
            <div className="flex items-center gap-3 rounded-sm border border-line p-4">
              <Avatar name={a.userName} />
              <div className="min-w-0 flex-1">
                <p className="text-body-strong">{a.userName}</p>
                <p className="text-caption text-muted">{a.userId} · {a.userCountry}</p>
              </div>
              <StatusBadge status={a.kyc} />
              {user && <StatusBadge status={user.status} />}
            </div>
            <DetailList items={a.signals.map(([label, value]) => ({ label, value }))} />
          </ModalSection>

          {a.evidence.length > 0 && a.amount && (
            <ModalSection title="Related activity">
              <div className="overflow-hidden rounded-sm border border-line">
                {a.evidence.map((e) => (
                  <div key={e.id} className={cn("flex items-center gap-3 border-b border-line px-4 py-3 last:border-0", e.flagged && "bg-danger-bg")}>
                    <span className="min-w-0 flex-1">
                      <span className="block text-body-strong">{e.label}</span>
                      <span className="block font-mono text-caption text-muted">{e.id} · {formatDate(e.at)}</span>
                    </span>
                    {e.flagged && <StatusBadge status="Flagged" tone="danger" />}
                    <span className="text-body-strong tabular">{formatMoney(e.amount)}</span>
                  </div>
                ))}
              </div>
            </ModalSection>
          )}

          <ModalSection title="Timeline">
            <Timeline items={timeline} />
          </ModalSection>
        </div>
      </Modal>

      {c && (
        <ConfirmModal
          open
          onClose={() => setConfirm(null)}
          tone={c.tone}
          icon={c.icon}
          title={c.title}
          description={`${a.userName} · ${a.id}. ${c.description}`}
          impact={c.impact}
          reasons={c.reasons}
          confirmLabel={c.confirmLabel}
          onConfirm={act}
        />
      )}
    </>
  )
}
