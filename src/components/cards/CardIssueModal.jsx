import { useState } from "react"
import { Link } from "react-router-dom"
import { CheckCircle2, ChevronLeft, ChevronRight, ExternalLink, Eye, Paperclip, Snowflake } from "lucide-react"
import Modal, { ModalSection } from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import StatusBadge from "@/components/ui/StatusBadge"
import DetailList from "@/components/ui/DetailList"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { useCardsStore } from "@/store/cards.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney } from "@/utils/format"
import CardFace from "./CardFace"
import CardActionModal from "./CardActionModal"
import { PriorityBadge } from "./cardUi"

const RESOLVE_REASONS = [
  { value: "Charge confirmed as valid", label: "Charge confirmed as valid" },
  { value: "Refund issued", label: "Refund issued to the card" },
  { value: "Card replaced", label: "Card frozen / replaced" },
  { value: "Issue fixed", label: "Technical issue fixed" },
]

/** "Report a card issue" from the app — admin review. */
export default function CardIssueModal({ id, queue = [], onNavigate, onClose }) {
  const issue = useCardsStore((s) => s.issues.find((x) => x.id === id))
  const card = useCardsStore((s) => s.cards.find((c) => c.id === issue?.cardId))
  const updateIssue = useCardsStore((s) => s.updateIssue)
  const admin = useAuthStore((s) => s.user)
  const [confirm, setConfirm] = useState(null) // resolve | freeze
  if (!issue) return null

  const idx = queue.indexOf(issue.id)
  const prev = queue[idx - 1]
  const next = queue[idx + 1]
  const t = issue.transaction

  const startReview = () => {
    updateIssue(issue.id, { status: "In review", assignee: admin?.name })
    toast.info("Marked in review", `${issue.id} assigned to you`)
  }
  const resolve = async ({ reason, note }) => {
    await new Promise((r) => setTimeout(r, 500)) // TODO: API
    updateIssue(issue.id, {
      status: "Resolved",
      resolution: [reason && reason !== "other" ? reason : null, note].filter(Boolean).join(" · "),
      resolvedBy: admin?.name,
    })
    toast.success("Issue resolved", "The user is notified in the app.")
    next ? onNavigate(next) : onClose()
  }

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
                <h2 className="truncate">{issue.category}</h2>
                <StatusBadge status={issue.status} />
                <PriorityBadge priority={issue.priority} />
              </div>
              <p className="truncate text-caption text-muted">{issue.id} · {issue.userName} · {formatDate(issue.createdAt)}</p>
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
          <Link to={`/cards/${issue.cardId}`} className="flex items-center gap-1.5 text-body-strong text-secondary hover:text-ink">
            <ExternalLink className="size-4" /> Open card
          </Link>
        }
        footer={
          issue.status === "Resolved" ? (
            <Button variant="secondary" onClick={onClose}>Close</Button>
          ) : (
            <>
              {card?.status === "Active" && <Button variant="info-soft" icon={Snowflake} onClick={() => setConfirm("freeze")}>Freeze card</Button>}
              {issue.status === "Open" && <Button variant="secondary" icon={Eye} onClick={startReview}>Mark in review</Button>}
              <Button icon={CheckCircle2} onClick={() => setConfirm("resolve")}>Resolve</Button>
            </>
          )
        }
      >
        <div className="flex flex-col gap-section">
          <ModalSection title="User's report">
            <div className="flex flex-col gap-2 rounded-sm bg-subtle px-4 py-3">
              <p className="text-body-strong">{issue.subject}</p>
              <p className="text-body text-secondary">{issue.description}</p>
              {issue.attachment && (
                <span className="flex items-center gap-1.5 text-caption text-secondary"><Paperclip className="size-3.5" /> {issue.attachment}</span>
              )}
            </div>
          </ModalSection>

          {t && (
            <ModalSection title="Reported transaction">
              <DetailList
                items={[
                  { label: "Merchant", value: t.merchant },
                  { label: "Amount", value: <span className="font-medium tabular">{formatMoney(t.amount)}</span> },
                  { label: "Date", value: formatDate(t.date) },
                  { label: "Status", value: <StatusBadge status={t.status} /> },
                  { label: "Country", value: t.country },
                  { label: "Reference", value: t.id, copy: t.id, mono: true },
                ]}
              />
            </ModalSection>
          )}

          {card && (
            <ModalSection title="Card">
              <div className="flex items-center gap-4 rounded-sm border border-line p-4">
                <CardFace card={card} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-body-strong">{card.name} •••• {card.last4}</p>
                  <p className="text-caption text-muted">{card.type} · {card.network} · {formatMoney(card.balance)} balance</p>
                </div>
                <StatusBadge status={card.status} />
              </div>
            </ModalSection>
          )}

          {issue.status === "Resolved" && issue.resolution && (
            <div className="flex gap-3 rounded-sm bg-success-bg px-4 py-3 text-body text-success-text">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
              <span><span className="font-medium">Resolved{issue.resolvedBy ? ` by ${issue.resolvedBy}` : ""}:</span> {issue.resolution}</span>
            </div>
          )}
        </div>
      </Modal>

      <ConfirmModal
        open={confirm === "resolve"}
        onClose={() => setConfirm(null)}
        tone="success"
        icon={CheckCircle2}
        title="Resolve this issue?"
        description="The user sees the resolution in the app."
        reasons={RESOLVE_REASONS}
        confirmLabel="Resolve issue"
        onConfirm={resolve}
      />
      {confirm === "freeze" && <CardActionModal action="freeze" card={card} onClose={() => setConfirm(null)} />}
    </>
  )
}
