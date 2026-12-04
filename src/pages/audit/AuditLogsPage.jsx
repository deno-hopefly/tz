import { useMemo, useState } from "react"
import { Activity, Download, LogIn, ScrollText, Search, ShieldAlert, Users } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import StatCard from "@/components/ui/StatCard"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Select from "@/components/ui/Select"
import DateRangeFilter, { inDateRange } from "@/components/ui/DateRangeFilter"
import DataTable from "@/components/ui/DataTable"
import Pagination from "@/components/ui/Pagination"
import Avatar from "@/components/ui/Avatar"
import AuditLogModal from "@/components/audit/AuditLogModal"
import { SeverityBadge } from "@/components/audit/auditUi"
import { AUDIT_LOGS, AUDIT_MODULES, SEVERITY } from "@/data/audit.mock"
import { useAdminsStore } from "@/store/admins.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatNumber } from "@/utils/format"
import { cn } from "@/utils/cn"
import FilterBar from "@/components/ui/FilterBar"

const PAGE_SIZE = 15
const DAY = 24 * 3600000

export default function AuditLogsPage() {
  const admins = useAdminsStore((s) => s.admins)
  const logs = AUDIT_LOGS // TODO: API (read-only, server-side paging)
  const [q, setQ] = useState("")
  const [admin, setAdmin] = useState("all")
  const [module, setModule] = useState("all")
  const [severity, setSeverity] = useState("all")
  const [range, setRange] = useState(null)
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(null)
  const set = (fn) => (v) => { fn(v); setPage(1) }

  const filtered = useMemo(
    () => logs.filter((l) =>
      (admin === "all" || l.adminId === admin) &&
      (module === "all" || l.module === module) &&
      (severity === "all" || l.severity === severity) &&
      inDateRange(l.at, range) &&
      `${l.id} ${l.action} ${l.adminName || ""} ${l.adminEmail} ${l.targetId || ""} ${l.ip}`.toLowerCase().includes(q.toLowerCase())),
    [logs, admin, module, severity, range, q],
  )
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = q || admin !== "all" || module !== "all" || severity !== "all" || range
  const reset = () => { setQ(""); setAdmin("all"); setModule("all"); setSeverity("all"); setRange(null); setPage(1) }

  const today = logs.filter((l) => Date.now() - new Date(l.at) < DAY)
  const critical = today.filter((l) => l.severity === "Critical")
  const failedLogins = today.filter((l) => l.action === "Failed login")
  const activeAdmins = new Set(today.filter((l) => l.adminName).map((l) => l.adminId)).size

  const columns = [
    {
      key: "at", header: "Time",
      // mobile card: what happened, who and when (time alone says nothing)
      mobileRender: (l) => (
        <span className="flex items-center gap-3">
          <Avatar name={l.adminName || "?"} />
          <span className="min-w-0">
            <span className={cn("block", l.result === "Failed" && "text-danger-text")}>{l.action}</span>
            <span data-keep className="block truncate text-caption text-muted">{l.adminName || "Unknown"} · {formatDate(l.at)}</span>
          </span>
        </span>
      ),
      render: (l) => <span className="whitespace-nowrap text-secondary tabular">{formatDate(l.at)}</span> },
    {
      key: "admin", header: "Admin",
      render: (l) => (
        <span className="flex items-center gap-3">
          <Avatar name={l.adminName || "?"} />
          <span className="min-w-0">
            <span className="block text-body-strong">{l.adminName || "Unknown"}</span>
            <span className="block font-mono text-caption text-muted">{l.ip}</span>
          </span>
        </span>
      ),
    },
    {
      key: "action", header: "Action",
      render: (l) => (
        <span className="min-w-0">
          <span className={cn("block text-body-strong", l.result === "Failed" && "text-danger-text")}>{l.action}</span>
          <span className="block text-caption text-muted">{l.module}</span>
        </span>
      ),
    },
    {
      key: "target", header: "Target",
      render: (l) => l.targetType
        ? <span className="flex flex-col"><span className="text-secondary">{l.targetType}</span><span className="font-mono text-caption text-muted">{l.targetId}</span></span>
        : <span className="text-muted">—</span>,
    },
    {
      key: "change", header: "Change",
      render: (l) => l.changes[0]
        ? <span className="block max-w-56 truncate text-caption text-secondary">{l.changes[0].field}: {l.changes[0].from ?? "—"} → <span className="font-medium text-ink">{l.changes[0].to}</span></span>
        : <span className="text-caption text-muted">{l.note || "—"}</span>,
    },
    { key: "severity", header: "Severity", render: (l) => <SeverityBadge severity={l.severity} /> },
  ]

  return (
    <>
      <PageHeader
        title="Audit logs"
        actions={<Button variant="secondary" icon={Download} className="max-md:hidden" onClick={() => toast.success("Export started", `${filtered.length} events · CSV`)}>Export</Button>}
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Events today" value={formatNumber(today.length)} icon={Activity} tone="brand" meta="Every admin action is recorded" />
        <StatCard label="Critical actions" value={formatNumber(critical.length)} icon={ShieldAlert} tone="danger" meta="Last 24 hours" />
        <StatCard label="Failed logins" value={formatNumber(failedLogins.length)} icon={LogIn} tone="warning" meta="Last 24 hours" />
        <StatCard label="Active admins" value={formatNumber(activeAdmins)} icon={Users} tone="info" meta="Took an action today" />
      </div>

      <Card flush footer={<Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />}>
        <FilterBar>
          <Input icon={Search} placeholder="Search action, admin, target or IP" value={q} onChange={(e) => set(setQ)(e.target.value)} className="w-full sm:w-64" />
          <Select value={admin} onChange={set(setAdmin)}
            options={[{ value: "all", label: "All admins" }, ...admins.filter((a) => a.status !== "Invited").map((a) => ({ value: a.id, label: a.name }))]} />
          <Select value={module} onChange={set(setModule)}
            options={[{ value: "all", label: "All modules" }, ...AUDIT_MODULES.map((m) => ({ value: m, label: m, count: logs.filter((l) => l.module === m).length }))]} />
          <Select value={severity} onChange={set(setSeverity)}
            options={[{ value: "all", label: "All severity" }, ...SEVERITY.map((s) => ({ value: s, label: s, count: logs.filter((l) => l.severity === s).length }))]} />
          <DateRangeFilter label="Date" value={range} onChange={set(setRange)} />
          {hasFilters && <Button variant="ghost" onClick={reset}>Clear filters</Button>}
          <span className="ml-auto text-caption text-muted tabular">{formatNumber(filtered.length)} events</span>
          <Button variant="secondary" icon={Download} className="md:hidden" onClick={() => toast.success("Export started", `${filtered.length} events · CSV`)}>Export</Button>
        </FilterBar>
        <DataTable
          columns={columns}
          rows={rows}
          onRowClick={(l) => setOpen({ id: l.id, queue: filtered.map((x) => x.id) })}
          empty={{ icon: ScrollText, title: "No events found", text: "Try changing the filters." }}
        />
      </Card>

      {open && (
        <AuditLogModal
          log={logs.find((l) => l.id === open.id)}
          queue={open.queue}
          onNavigate={(id) => setOpen((o) => ({ ...o, id }))}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  )
}
