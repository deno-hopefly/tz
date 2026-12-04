import ConfirmModal from "@/components/ui/ConfirmModal"
import { useUsersStore } from "@/store/users.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { KYC_DECISIONS } from "./kycConfig"

/** Approve / Resubmit / Reject confirmation. Saves the decision (mock store, later API). */
export default function KycDecisionModal({ decision, user, onClose, onDone }) {
  const setKyc = useUsersStore((s) => s.setKyc)
  const admin = useAuthStore((s) => s.user)
  const c = decision && KYC_DECISIONS[decision]
  if (!c || !user) return null

  return (
    <ConfirmModal
      open
      onClose={onClose}
      tone={c.tone}
      icon={c.icon}
      title={c.title}
      description={c.description(user)}
      impact={c.impact}
      reasons={c.reasons}
      confirmLabel={c.confirmLabel}
      onConfirm={async ({ reason, note }) => {
        await new Promise((r) => setTimeout(r, 500)) // TODO: API call
        setKyc(user.id, c.next, { decision, reason, note, by: admin?.name, at: new Date().toISOString() })
        toast.success(`KYC ${c.next === "Resubmit" ? "resubmission requested" : c.next.toLowerCase()}`, `${user.name} has been notified.`)
        onDone?.(user)
      }}
    />
  )
}
