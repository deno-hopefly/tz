import { useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { KeyRound, MoreHorizontal, Search, ShieldAlert, ShieldCheck, UserCog, UserPlus, Users, MailCheck, Send } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import StatCard from "@/components/ui/StatCard"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Select from "@/components/ui/Select"
import Tabs from "@/components/ui/Tabs"
import DataTable from "@/components/ui/DataTable"
import StatusBadge from "@/components/ui/StatusBadge"
import Avatar from "@/components/ui/Avatar"
import DropdownMenu from "@/components/ui/DropdownMenu"
import ConfirmModal from "@/components/ui/ConfirmModal"
import AdminFormModal from "@/components/admins/AdminFormModal"
import RolesPanel from "@/components/admins/RolesPanel"
import { ADMIN_ACTIONS } from "@/components/admins/adminUi"
import { useAdminsStore } from "@/store/admins.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatNumber } from "@/utils/format"
import FilterBar from "@/components/ui/FilterBar"

const ONLINE_MIN = 15
const isOnline = (a) => a.lastActive && Date.now() - new Date(a.lastActive) < ONLINE_MIN * 60000

function AdminsTable({ onEdit, onAction }) {
  const admins = useAdminsStore((s) => s.admins)
  const roles = useAdminsStore((s) => s.roles)
  const me = useAuthStore((s) => s.user?.name)
  const [q, setQ] = useState("")
  const [role, setRole] = useState("all")
  const [status, setStatus] = useState("all")

  const roleName = (id) => roles.find((r) => r.id === id)?.name || "—"
  const superCount = admins.filter((a) => a.role === "super-admin" && a.status === "Active").length
  const rows = useMemo(
    () => admins.filter((a) =>
      (role === "all" || a.role === role) && (status === "all" || a.status === status) &&
      `${a.name} ${a.email} ${a.id}`.toLowerCase().includes(q.toLowerCase())),
    [admins, role, status, q],
  )
  const hasFilters = q || role !== "all" || status !== "all"

  const menu = (a) => {
    const self = a.name === me
    const lastSuper = a.role === "super-admin" && superCount <= 1
    if (a.status === "Invited") {
      return [
        { label: "Resend invite", icon: Send, onClick: () => toast.success("Invite resent", a.email) },
        { label: "Change role", icon: UserCog, onClick: () => onEdit(a) },
        { divider: true },
        { label: "Cancel invite", icon: ADMIN_ACTIONS.remove.icon, danger: true, onClick: () => onAction("remove", a) },
      ]
    }
    return [
      ...(!self && !lastSuper ? [{ label: "Change role", icon: UserCog, onClick: () => onEdit(a) }] : []),
      ...(a.twoFA ? [{ label: "Reset 2FA", icon: KeyRound, onClick: () => onAction("reset2fa", a) }] : []),
      ...(!self ? [{ divider: true }] : []),
      ...(!self && a.status === "Active" && !lastSuper ? [{ label: "Suspend", icon: ADMIN_ACTIONS.suspend.icon, danger: true, onClick: () => onAction("suspend", a) }] : []),
      ...(a.status === "Suspended" ? [{ label: "Reactivate", icon: ADMIN_ACTIONS.reactivate.icon, onClick: () => onAction("reactivate", a) }] : []),
      ...(!self && !lastSuper ? [{ label: "Remove admin", icon: ADMIN_ACTIONS.remove.icon, danger: true, onClick: () => onAction("remove", a) }] : []),
    ]
  }

  const columns = [
    {
      key: "admin", header: "Admin",
      render: (a) => (
        <span className="flex items-center gap-3">
          <span className="relative">
            <Avatar name={a.name} />
            {isOnline(a) && <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-pill border-2 border-surface bg-success" />}
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-2 text-body-strong">{a.name}{a.name === me && <span className="text-caption font-normal text-muted">(you)</span>}</span>
            <span className="block text-caption text-muted">{a.email}</span>
          </span>
        </span>
      ),
    },
    { key: "role", header: "Role", render: (a) => <span className="text-body-strong">{roleName(a.role)}</span> },
    { key: "status", header: "Status", render: (a) => <StatusBadge status={a.status} /> },
    {
      key: "2fa", header: "2FA",
      render: (a) => a.status === "Invited" ? <span className="text-muted">—</span> : a.twoFA
        ? <span className="flex items-center gap-1.5 text-success-text"><ShieldCheck className="size-4" /> On</span>
        : <span className="flex items-center gap-1.5 text-danger-text"><ShieldAlert className="size-4" /> Off</span>,
    },
    {
      key: "active", header: "Last active",
      render: (a) => a.status === "Invited"
        ? <span className="text-caption text-muted">Invited by {a.invitedBy}</span>
        : <span className="flex flex-col"><span className="text-secondary">{isOnline(a) ? "Online now" : formatDate(a.lastActive)}</span><span className="font-mono text-caption text-muted">{a.lastIp}</span></span>,
    },
    {
      key: "menu", header: "", align: "right", width: 56,
      render: (a) => {
        const items = menu(a).filter((it, i, arr) => !(it.divider && (i === arr.length - 1 || i === 0)))
        return items.length ? (
          <DropdownMenu items={items} trigger={({ toggle }) => <Button variant="ghost" size="icon" className="size-control-sm" aria-label="Actions" onClick={(e) => { e.stopPropagation(); toggle() }}><MoreHorizontal className="size-4" /></Button>} />
        ) : null
      },
    },
  ]

  return (
    <>
      <FilterBar>
        <Input icon={Search} placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} className="w-full sm:w-64" />
        <Select value={role} onChange={setRole}
          options={[{ value: "all", label: "All roles" }, ...roles.map((r) => ({ value: r.id, label: r.name, count: admins.filter((a) => a.role === r.id).length }))]} />
        <Select value={status} onChange={setStatus}
          options={[{ value: "all", label: "All status" }, ...["Active", "Invited", "Suspended"].map((s) => ({ value: s, label: s, count: admins.filter((a) => a.status === s).length }))]} />
        {hasFilters && <Button variant="ghost" onClick={() => { setQ(""); setRole("all"); setStatus("all") }}>Clear filters</Button>}
        <span className="ml-auto text-caption text-muted tabular">{formatNumber(rows.length)} admins</span>
      </FilterBar>
      <DataTable columns={columns} rows={rows} empty={{ icon: Users, title: "No admins found", text: "Try changing the filters." }} />
    </>
  )
}

export default function AdminsPage() {
  const admins = useAdminsStore((s) => s.admins)
  const roles = useAdminsStore((s) => s.roles)
  const updateAdmin = useAdminsStore((s) => s.updateAdmin)
  const removeAdmin = useAdminsStore((s) => s.removeAdmin)
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") === "roles" ? "roles" : "admins"
  const [form, setForm] = useState(null) // { admin|null }
  const [action, setAction] = useState(null) // { key, admin }

  const active = admins.filter((a) => a.status === "Active")
  const invited = admins.filter((a) => a.status === "Invited")
  const no2fa = active.filter((a) => !a.twoFA)
  const cfg = action && ADMIN_ACTIONS[action.key]

  return (
    <>
      <PageHeader
        title="Admins & roles"
        actions={<Button icon={UserPlus} onClick={() => setForm({ admin: null })}>Invite admin</Button>}
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Active admins" value={formatNumber(active.length)} icon={Users} tone="brand"
          meta={<><span className="font-medium text-ink">{active.filter(isOnline).length}</span> online now</>} />
        <StatCard label="Pending invites" value={formatNumber(invited.length)} icon={MailCheck} tone="info" meta="Waiting for them to sign up" />
        <StatCard label="2FA off" value={formatNumber(no2fa.length)} icon={ShieldAlert} tone={no2fa.length ? "danger" : "success"}
          meta={no2fa.length ? "Ask them to turn it on" : "Every admin is protected"} />
        <StatCard label="Roles" value={formatNumber(roles.length)} icon={UserCog} tone="warning"
          meta={<><span className="font-medium text-ink">{roles.filter((r) => !r.system).length}</span> editable</>} />
      </div>

      <Card flush>
        <Tabs
          value={tab}
          onChange={(v) => setParams(v === "admins" ? {} : { tab: v }, { replace: true })}
          items={[{ value: "admins", label: "Admins", count: admins.length }, { value: "roles", label: "Roles & permissions", count: roles.length }]}
        />
        {tab === "admins" ? (
          <AdminsTable onEdit={(a) => setForm({ admin: a })} onAction={(key, a) => setAction({ key, admin: a })} />
        ) : (
          <RolesPanel />
        )}
      </Card>

      {form && <AdminFormModal admin={form.admin} onClose={() => setForm(null)} />}
      {cfg && (
        <ConfirmModal
          open
          onClose={() => setAction(null)}
          tone={cfg.tone}
          icon={cfg.icon}
          title={action.admin.status === "Invited" && action.key === "remove" ? "Cancel this invite?" : cfg.title}
          description={`${action.admin.name} · ${action.admin.email}. ${cfg.description}`}
          impact={cfg.impact}
          reasons={cfg.reasons}
          confirmLabel={action.admin.status === "Invited" && action.key === "remove" ? "Cancel invite" : cfg.confirmLabel}
          onConfirm={async () => {
            await new Promise((r) => setTimeout(r, 500)) // TODO: API
            if (cfg.remove) removeAdmin(action.admin.id)
            else updateAdmin(action.admin.id, cfg.next)
            toast.success(cfg.done, action.admin.name)
          }}
        />
      )}
    </>
  )
}
