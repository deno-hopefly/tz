import { CheckCircle2, RotateCcw, XCircle } from "lucide-react"

export const KYC_TONE = { Approved: "success", Pending: "warning", Rejected: "danger", Resubmit: "info" }

export const DOC_ISSUE_REASONS = [
  { value: "blurred", label: "Document image is blurred" },
  { value: "expired", label: "Document expired" },
  { value: "mismatch", label: "Name / DOB does not match" },
  { value: "selfie", label: "Selfie does not match the document" },
  { value: "edited", label: "Document looks edited" },
  { value: "unsupported", label: "Unsupported document type" },
]

/** One config for KYC decisions - used by KYC queue + user profile KYC tab. */
export const KYC_DECISIONS = {
  approve: {
    tone: "success", icon: CheckCircle2, next: "Approved",
    title: "Approve KYC?", confirmLabel: "Approve",
    description: (u) => `${u.name} will be verified and can use all services.`,
    impact: ["Wallet limits are unlocked", "User can apply for virtual cards", "User gets an approval notification"],
  },
  resubmit: {
    tone: "warning", icon: RotateCcw, next: "Resubmit",
    title: "Ask to resubmit?", confirmLabel: "Request resubmission", reasons: DOC_ISSUE_REASONS,
    description: (u) => `${u.name} will be asked to upload new documents.`,
  },
  reject: {
    tone: "danger", icon: XCircle, next: "Rejected",
    title: "Reject KYC?", confirmLabel: "Reject KYC", reasons: DOC_ISSUE_REASONS,
    description: (u) => `${u.name} will be notified with the reason.`,
    impact: ["User stays on restricted limits", "Cards and withdrawals stay disabled"],
  },
}

export const reasonLabel = (value) => DOC_ISSUE_REASONS.find((r) => r.value === value)?.label || "Other"
