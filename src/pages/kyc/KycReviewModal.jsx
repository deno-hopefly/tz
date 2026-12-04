import { useState } from "react"
import { Link } from "react-router-dom"
import { CheckCircle2, ChevronLeft, ChevronRight, ExternalLink, RotateCcw, XCircle } from "lucide-react"
import Modal from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import Avatar from "@/components/ui/Avatar"
import StatusBadge from "@/components/ui/StatusBadge"
import Timeline from "@/components/ui/Timeline"
import KycDocuments from "@/components/kyc/KycDocuments"
import KycDetails from "@/components/kyc/KycDetails"
import KycDecisionModal from "@/components/kyc/KycDecisionModal"
import { ModalSection } from "@/components/ui/Modal"
import { getUserDetail } from "@/data/userDetail.mock"

const CHECKS = ["Name matches the profile", "Date of birth matches", "Document is valid (not expired)", "Selfie matches the document photo"]

/**
 * Review one KYC from the queue: documents left, data + checklist + decision right.
 * Prev / Next move through the current queue; after a decision it jumps to the next item.
 */
export default function KycReviewModal({ user, queue, onNavigate, onClose }) {
  const [decision, setDecision] = useState(null)
  const [checked, setChecked] = useState({})
  if (!user) return null

  const { kyc } = getUserDetail(user)
  const idx = queue.findIndex((u) => u.id === user.id)
  const prev = queue[idx - 1]
  const next = queue[idx + 1]
  const go = (u) => { setChecked({}); onNavigate(u) }
  const allChecked = CHECKS.every((c) => checked[c])

  return (
    <>
      <Modal
        open
        onClose={onClose}
        size="xl"
        header={
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Avatar name={user.name} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate">{user.name}</h2>
                <StatusBadge status={user.kyc} />
              </div>
              <p className="text-caption text-muted">{user.id} · {kyc.docType} · {user.country}</p>
            </div>
            <div className="ml-auto hidden items-center gap-1 sm:flex">
              <span className="mr-2 text-caption text-muted tabular">{idx + 1} of {queue.length}</span>
              <Button variant="secondary" size="icon" className="size-control-sm" disabled={!prev} onClick={() => go(prev)} aria-label="Previous"><ChevronLeft className="size-4" /></Button>
              <Button variant="secondary" size="icon" className="size-control-sm" disabled={!next} onClick={() => go(next)} aria-label="Next"><ChevronRight className="size-4" /></Button>
            </div>
          </div>
        }
        footerStart={
          <Link to={`/users/${user.id}`} className="flex items-center gap-1.5 text-body-strong text-secondary hover:text-ink">
            <ExternalLink className="size-4" /> Open full profile
          </Link>
        }
        footer={
          <>
            <Button variant="danger-soft" icon={XCircle} disabled={user.kyc === "Rejected"} onClick={() => setDecision("reject")}>Reject</Button>
            <Button variant="secondary" icon={RotateCcw} onClick={() => setDecision("resubmit")}>Resubmit</Button>
            <Button icon={CheckCircle2} disabled={user.kyc === "Approved" || !allChecked} title={!allChecked ? "Complete the checklist first" : undefined} onClick={() => setDecision("approve")}>Approve</Button>
          </>
        }
      >
        <div className="grid gap-section lg:grid-cols-5">
          <ModalSection title="Documents" className="lg:col-span-3">
            <KycDocuments documents={kyc.documents} docType={kyc.docType} owner={user.name} />
          </ModalSection>

          <div className="flex flex-col gap-section lg:col-span-2">
            <ModalSection title="Extracted details">
              <KycDetails user={user} kyc={kyc} columns={1} />
            </ModalSection>

            <ModalSection
              title="Reviewer checklist"
              action={<span className="text-caption text-muted tabular">{CHECKS.filter((c) => checked[c]).length}/{CHECKS.length}</span>}
            >
              <div className="flex flex-col gap-1">
                {CHECKS.map((c) => (
                  <label key={c} className="flex h-control cursor-pointer items-center gap-3 rounded-sm px-3 text-body hover:bg-subtle">
                    <input type="checkbox" className="size-4 accent-ink" checked={!!checked[c]} onChange={(e) => setChecked((s) => ({ ...s, [c]: e.target.checked }))} />
                    {c}
                  </label>
                ))}
              </div>
              {!allChecked && user.kyc !== "Approved" && (
                <p className="text-caption text-muted">Tick all checks before approving.</p>
              )}
            </ModalSection>

            <ModalSection title="History">
              <Timeline items={kyc.history} />
            </ModalSection>
          </div>
        </div>
      </Modal>

      <KycDecisionModal
        decision={decision}
        user={user}
        onClose={() => setDecision(null)}
        onDone={() => (next ? go(next) : onClose())}
      />
    </>
  )
}
