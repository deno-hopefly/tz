import { Link } from "react-router-dom"
import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, Lock } from "lucide-react"
import Modal, { ModalSection } from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import Avatar from "@/components/ui/Avatar"
import StatusBadge from "@/components/ui/StatusBadge"
import DetailList from "@/components/ui/DetailList"
import { formatDate } from "@/utils/format"
import { SeverityBadge } from "./auditUi"

/** One audit event: who, what, before → after, where from. Read-only. */
export default function AuditLogModal({ log: l, queue, onNavigate, onClose }) {
  const idx = queue.indexOf(l.id)
  const prev = queue[idx - 1]
  const next = queue[idx + 1]

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      header={
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate">{l.action}</h2>
              <SeverityBadge severity={l.severity} />
              {l.result === "Failed" && <StatusBadge status="Failed" />}
            </div>
            <p className="truncate font-mono text-caption text-muted">{l.id} · {formatDate(l.at)}</p>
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
      footerStart={<span className="flex items-center gap-1.5 text-caption text-muted"><Lock className="size-3.5" /> Audit logs can't be edited or deleted</span>}
      footer={
        <>
          {l.targetLink && (
            <Link to={l.targetLink}><Button variant="secondary" icon={ExternalLink}>Open {l.targetType.toLowerCase()}</Button></Link>
          )}
          <Button variant="secondary" onClick={onClose}>Close</Button>
        </>
      }
    >
      <div className="flex flex-col gap-section">
        <div className="flex items-center gap-3 rounded-sm bg-subtle px-4 py-3">
          <Avatar name={l.adminName || "?"} />
          <div className="min-w-0 flex-1">
            <p className="text-body-strong">{l.adminName || "Unknown user"}</p>
            <p className="truncate text-caption text-muted">{l.adminEmail}</p>
          </div>
          <span className="text-caption text-muted">{l.module}</span>
        </div>

        {l.changes.length > 0 && (
          <ModalSection title="Changes">
            <div className="overflow-hidden rounded-sm border border-line">
              {l.changes.map((c) => (
                <div key={c.field} className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 last:border-0">
                  <span className="w-32 shrink-0 text-caption text-muted">{c.field}</span>
                  <span className="rounded-sm bg-danger-bg px-2 py-0.5 font-mono text-caption text-danger-text line-through">{c.from ?? "empty"}</span>
                  <ArrowRight className="size-4 text-muted" />
                  <span className="rounded-sm bg-success-bg px-2 py-0.5 font-mono text-caption text-success-text">{c.to ?? "empty"}</span>
                </div>
              ))}
            </div>
          </ModalSection>
        )}

        <ModalSection title="Details">
          <DetailList
            items={[
              { label: "Target", value: l.targetType ? `${l.targetType} · ${l.targetId}` : "—", mono: !!l.targetType },
              { label: "Result", value: <StatusBadge status={l.result} /> },
              { label: "Reason", value: l.reason || l.note || "—", full: true },
            ]}
          />
        </ModalSection>

        <ModalSection title="Source">
          <DetailList
            items={[
              { label: "IP address", value: l.ip, copy: l.ip, mono: true },
              { label: "Location", value: l.location },
              { label: "Device", value: l.device },
              { label: "Request ID", value: l.requestId, copy: l.requestId, mono: true },
            ]}
          />
        </ModalSection>
      </div>
    </Modal>
  )
}
