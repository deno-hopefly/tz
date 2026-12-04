
import { Link } from "react-router-dom"
import { ExternalLink, X } from "lucide-react"
import Select from "@/components/ui/Select"
import StatusBadge from "@/components/ui/StatusBadge"
import Avatar from "@/components/ui/Avatar"
import { AGENTS, TEAMS, TICKET_STATUSES, TICKET_TYPES } from "@/data/support.mock"
import { useSupportStore } from "@/store/support.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatDate } from "@/utils/format"
import { cn } from "@/utils/cn"
import { PriorityPicker } from "./supportUi"

const Field = ({ label, children }) => (
  <div className="flex flex-col gap-label">
    <span className="text-body-strong">{label}</span>
    {children}
  </div>
)
const opts = (list) => list.map((v) => ({ value: v, label: v }))

/** Right pane: assignee, team, type, status, priority + customer info. */
export default function TicketDetails({ ticket: t, open, onClose }) {
  const update = useSupportStore((s) => s.update)
  const addMessage = useSupportStore((s) => s.addMessage)
  const me = useAuthStore((s) => s.user?.name)

  const change = (key, label) => (v) => {
    if (v === t[key]) return
    update(t.id, { [key]: v === "none" ? null : v })
    addMessage(t.id, { kind: "event", text: `${me} changed ${label} to ${v === "none" ? "unassigned" : v}` })
    toast.success(`${label[0].toUpperCase()}${label.slice(1)} updated`, `${t.id} · ${v === "none" ? "Unassigned" : v}`)
  }

  return (
    <aside className={cn("min-h-0 w-80 shrink-0 flex-col overflow-y-auto border-l border-line max-md:absolute max-md:inset-0 max-md:z-10 max-md:w-full max-md:border-0 max-md:bg-surface", open ? "flex" : "hidden xl:flex")}>
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h3>Ticket details</h3>
        <button onClick={onClose} className="text-muted hover:text-ink xl:hidden" aria-label="Close"><X className="size-4" /></button>
      </div>

      <div className="flex flex-col gap-stack p-5">
        <Field label="Assignee">
          <Select className="w-full" value={t.assignee || "none"} onChange={change("assignee", "assignee")}
            options={[{ value: "none", label: "Unassigned" }, ...opts(AGENTS)]} />
        </Field>
        <Field label="Team"><Select className="w-full" value={t.team} onChange={change("team", "team")} options={opts(TEAMS)} /></Field>
        <Field label="Ticket type"><Select className="w-full" value={t.type} onChange={change("type", "type")} options={opts(TICKET_TYPES)} /></Field>
        <Field label="Status"><Select className="w-full" value={t.status} onChange={change("status", "status")} options={opts(TICKET_STATUSES)} /></Field>
        <Field label="Priority"><PriorityPicker value={t.priority} onChange={change("priority", "priority")} /></Field>
      </div>

      <div className="flex flex-col gap-3 border-t border-line p-5">
        <div className="flex items-center justify-between">
          <h3>Customer</h3>
          <Link to={`/users/${t.userId}`} className="flex items-center gap-1 text-caption font-medium text-secondary hover:text-ink">Profile <ExternalLink className="size-3.5" /></Link>
        </div>
        <div className="flex items-center gap-3">
          <Avatar name={t.userName} />
          <div className="min-w-0">
            <p className="truncate text-body-strong">{t.userName}</p>
            <p className="truncate text-caption text-muted">{t.userEmail}</p>
          </div>
        </div>
        <dl className="flex flex-col gap-2.5 text-body">
          {[
            ["User ID", <span className="font-mono text-caption">{t.userId}</span>],
            ["KYC", <StatusBadge status={t.kyc} />],
            ["Country", t.country],
            ["Language", t.language],
            ["Channel", t.channel],
            ["Created", formatDate(t.createdAt)],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-3">
              <dt className="text-muted">{k}</dt>
              <dd className="truncate text-right">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  )
}
