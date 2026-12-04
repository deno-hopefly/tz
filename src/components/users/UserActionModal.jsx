import { Ban, Snowflake, Sun, UserCheck } from "lucide-react"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { toast } from "@/store/toast.store"

/**
 * Block / Unblock / Freeze / Unfreeze a user - one config per action.
 * Later: onConfirm calls the API; the audit log gets { action, reason, note }.
 */
export const USER_ACTIONS = {
  block: {
    tone: "danger",
    icon: Ban,
    title: "Block this user?",
    confirmLabel: "Block user",
    nextStatus: "Blocked",
    description: (u) => `${u.name} will be signed out and can't log in until unblocked.`,
    impact: ["All active sessions are ended", "Login, payments and withdrawals are disabled", "Virtual cards are locked"],
    reasons: [
      { value: "fraud", label: "Suspected fraud" },
      { value: "aml", label: "AML / compliance concern" },
      { value: "chargeback", label: "Chargeback abuse" },
      { value: "tos", label: "Terms of service violation" },
      { value: "request", label: "User requested account closure" },
    ],
    toast: (u) => ["User blocked", `${u.name} can no longer access TizoPay.`],
  },
  unblock: {
    tone: "success",
    icon: UserCheck,
    title: "Unblock this user?",
    confirmLabel: "Unblock user",
    nextStatus: "Active",
    description: (u) => `${u.name} will be able to log in and use all services again.`,
    reasons: [
      { value: "resolved", label: "Investigation resolved" },
      { value: "verified", label: "Identity re-verified" },
      { value: "error", label: "Blocked by mistake" },
    ],
    toast: (u) => ["User unblocked", `${u.name} has full access again.`],
  },
  freeze: {
    tone: "info",
    icon: Snowflake,
    title: "Freeze this wallet?",
    confirmLabel: "Freeze wallet",
    nextStatus: "Frozen",
    description: (u) => `${u.name} can still log in, but money can't move in or out.`,
    impact: ["Deposits, withdrawals and transfers are paused", "Card top-ups are paused", "Balance stays safe and visible to the user"],
    reasons: [
      { value: "suspicious", label: "Suspicious transaction activity" },
      { value: "kyc", label: "KYC documents need review" },
      { value: "dispute", label: "Open payment dispute" },
      { value: "legal", label: "Legal / regulator request" },
    ],
    toast: (u) => ["Wallet frozen", `${u.name}'s wallet is frozen.`],
  },
  unfreeze: {
    tone: "success",
    icon: Sun,
    title: "Unfreeze this wallet?",
    confirmLabel: "Unfreeze wallet",
    nextStatus: "Active",
    description: (u) => `${u.name} will be able to move money again.`,
    reasons: [
      { value: "cleared", label: "Activity reviewed and cleared" },
      { value: "kyc", label: "KYC completed" },
      { value: "dispute", label: "Dispute closed" },
    ],
    toast: (u) => ["Wallet unfrozen", `${u.name}'s wallet is active again.`],
  },
}

/** Which actions to show for a user's current status. */
export const actionsFor = (status) => ({
  freeze: status === "Frozen" ? "unfreeze" : status === "Active" ? "freeze" : null,
  block: status === "Blocked" ? "unblock" : "block",
})

export default function UserActionModal({ action, user, onClose, onDone }) {
  const cfg = action && USER_ACTIONS[action]
  if (!cfg || !user) return null

  return (
    <ConfirmModal
      open
      onClose={onClose}
      tone={cfg.tone}
      icon={cfg.icon}
      title={cfg.title}
      description={cfg.description(user)}
      impact={cfg.impact}
      reasons={cfg.reasons}
      confirmLabel={cfg.confirmLabel}
      onConfirm={async ({ reason, note }) => {
        await new Promise((r) => setTimeout(r, 600)) // TODO: API call
        onDone(user, cfg.nextStatus, { action, reason, note })
        toast.success(...cfg.toast(user))
      }}
    />
  )
}
