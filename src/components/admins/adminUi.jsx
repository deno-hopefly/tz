import { Ban, KeyRound, RotateCcw, Send, Trash2 } from "lucide-react"
import { ALL_MODULES } from "@/data/admins.mock"

/** Short "what can this role do" box (invite / change role). */
export function RoleSummary({ role }) {
  const mods = ALL_MODULES.filter((m) => role.permissions[m.key]?.length)
  const approve = mods.filter((m) => role.permissions[m.key].includes("approve"))
  return (
    <div className="flex flex-col gap-2 rounded-sm bg-subtle px-4 py-3">
      <p className="text-body text-secondary">{role.description}</p>
      <p className="text-caption text-muted">
        Access to <span className="font-medium text-ink">{mods.length}</span> of {ALL_MODULES.length} modules
        {approve.length > 0 && <> · can approve in <span className="font-medium text-ink">{approve.map((m) => m.label).join(", ")}</span></>}
      </p>
    </div>
  )
}

/** Confirm-config for admin account actions. */
export const ADMIN_ACTIONS = {
  suspend: {
    tone: "danger", icon: Ban, title: "Suspend this admin?", confirmLabel: "Suspend", done: "Admin suspended", next: { status: "Suspended" },
    description: "They're signed out everywhere and can't log in until reactivated.",
    impact: ["All active sessions end immediately", "Pending approvals by them stay as they are"],
    reasons: [
      { value: "Left the company", label: "Left the company" },
      { value: "Security concern", label: "Security concern" },
      { value: "Policy violation", label: "Policy violation" },
    ],
  },
  reactivate: {
    tone: "success", icon: RotateCcw, title: "Reactivate this admin?", confirmLabel: "Reactivate", done: "Admin reactivated", next: { status: "Active" },
    description: "They can log in again with their existing role.",
    reasons: [{ value: "Review completed", label: "Review completed" }, { value: "Back from leave", label: "Back from leave" }],
  },
  reset2fa: {
    tone: "info", icon: KeyRound, title: "Reset 2FA?", confirmLabel: "Reset 2FA", done: "2FA reset", next: { twoFA: false },
    description: "Their authenticator is removed. They must set up 2FA again on next login.",
    reasons: [{ value: "Lost phone", label: "Lost / changed phone" }, { value: "Security concern", label: "Security concern" }],
  },
  remove: {
    tone: "danger", icon: Trash2, title: "Remove this admin?", confirmLabel: "Remove admin", done: "Admin removed", remove: true,
    description: "Their admin account is deleted. Their past actions stay in the audit log.",
    reasons: [{ value: "Left the company", label: "Left the company" }, { value: "Invite sent by mistake", label: "Invite sent by mistake" }],
  },
  resend: { icon: Send },
}
