import { cn } from "@/utils/cn"

const TONES = {
  success: ["bg-success-bg text-success-text", "bg-success"],
  warning: ["bg-warning-bg text-warning-text", "bg-warning"],
  danger: ["bg-danger-bg text-danger-text", "bg-danger"],
  info: ["bg-info-bg text-info-text", "bg-info"],
  neutral: ["bg-neutral-bg text-neutral-text", "bg-muted"],
}

// One mapping for the whole panel (DESIGN_SYSTEM.md section 7)
const STATUS_TONE = {
  operational: "success", degraded: "warning", down: "danger", "not connected": "neutral", revoked: "neutral", live: "success", published: "success", ended: "neutral", confirmed: "success", shipped: "info", placed: "info", draft: "neutral", scheduled: "info", sending: "warning", sent: "success", cancelled: "neutral",   invited: "info", suspended: "danger", new: "danger", investigating: "warning", escalated: "danger", dismissed: "neutral", active: "success", approved: "success", completed: "success", success: "success", delivered: "success", verified: "success",
  pending: "warning", "pending review": "warning", "needs review": "warning", confirming: "info", expired: "neutral", returned: "info", declined: "danger", "pending activation": "warning", resolved: "success", "awaiting 2nd approval": "warning", processing: "warning", "in review": "warning", open: "warning", refunded: "info",
  rejected: "danger", failed: "danger", blocked: "danger", terminated: "danger",
  frozen: "info", locked: "info", "on hold": "info", resubmit: "info",
}

// label: shorter text to show (colour still comes from status)
export default function StatusBadge({ status, tone, label }) {
  const [box] = TONES[tone || STATUS_TONE[String(status).toLowerCase()] || "neutral"]
  return (
    <span data-keep className={cn("inline-flex h-badge items-center rounded-pill px-2.5 text-caption font-medium whitespace-nowrap", box)}>
      {label || status}
    </span>
  )
}
