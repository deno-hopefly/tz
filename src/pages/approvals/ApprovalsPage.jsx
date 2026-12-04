import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, CheckCircle2, ClipboardCheck, FileSearch, Hourglass, Search, UserCheck, XCircle } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import StatCard from "@/components/ui/StatCard"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Select from "@/components/ui/Select"
import DataTable from "@/components/ui/DataTable"
import StatusBadge from "@/components/ui/StatusBadge"
import Avatar from "@/components/ui/Avatar"
import { WaitingTime } from "@/components/withdrawals/withdrawalUi"
import ApprovalModal from "@/components/approvals/ApprovalModal"
import { APPROVAL_STATUSES, APPROVAL_TYPES } from "@/data/approvals.mock"
import { useApprovalsStore } from "@/store/approvals.store"
import { useWithdrawalsStore } from "@/store/withdrawals.store"
import { useAuthStore } from "@/store/auth.store"
import { formatDate, formatMoney, formatNumber } from "@/utils/format"
import FilterBar from "@/components/ui/FilterBar"

const DAY = 24 * 3600000

export default function ApprovalsPage() {
  const requests = useApprovalsStore((s) => s.requests)
  const withdrawals = useWithdrawalsStore((s) => s.withdrawals)
  const awaitingWd = withdrawals.filter((w) => w.status === "Awaiting 2nd approval")
  const me = useAuthStore((s) => s.user?.name)
  const [status, setStatus] = useState("mine")
  const [type, setType] = useState("all")
  const [q, setQ] = useState("")
  const [open, setOpen] = useState(null)

  const pending = requests.filter((r) => r.status === "Pending")
  const forMe = pending.filter((r) => r.maker !== me)
  const filtered = useMemo(
    () => requests
      .filter((r) =>
        (status === "all" || (status === "mine" ? r.status === "Pending" && r.maker !== me : status === "byme" ? r.maker === me : r.status === status)) &&
        (type === "all" || r.type === type) &&
        `${r.id} ${r.title} ${r.maker}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => (["mine", "Pending"].includes(status) ? 1 : -1) * (new Date(a.createdAt) - new Date(b.createdAt))),
    [requests, status, type, q, me],
  )
  const hasFilters = q || status !== "mine" || type !== "all"
  const recent = requests.filter((r) => r.decidedAt && Date.now() - new Date(r.decidedAt) < 7 * DAY)
  const openOne = (r, list = filtered) => setOpen({ id: r.id, queue: list.map((x) => x.id) })

  const columns = [
    {
      key: "req", header: "Request",
      render: (r) => (
        <span className="min-w-0">
          <span className="block max-w-96 truncate text-body-strong">{r.title}</span>
          <span className="block text-caption text-muted">{r.id} · {APPROVAL_TYPES[r.type].label}</span>
        </span>
      ),
    },
    {
      key: "maker", header: "Requested by",
      render: (r) => (
        <span className="flex items-center gap-2">
          <Avatar name={r.maker} />
          <span className="text-body">{r.maker}{r.maker === me && <span className="text-caption text-muted"> (you)</span>}</span>
        </span>
      ),
    },
    { key: "amt", header: "Amount", align: "right", render: (r) => r.amount ? <span className="text-body-strong tabular">{formatMoney(r.amount)}</span> : <span className="text-muted">—</span> },
    {
      key: "status", header: "Status",
      render: (r) => (
        <span className="flex flex-col items-start gap-1">
          <StatusBadge status={r.status} />
          {r.decidedBy && <span className="text-caption text-muted">by {r.decidedBy}</span>}
        </span>
      ),
    },
    { key: "age", header: "Requested", render: (r) => r.status === "Pending" ? <WaitingTime since={r.createdAt} /> : <span className="text-secondary">{formatDate(r.createdAt)}</span> },
    {
      key: "a", header: "", align: "right",
      render: (r) => {
        const act = r.status === "Pending" && r.maker !== me
        return <Button variant={act ? "primary" : "secondary"} size="sm" onClick={(e) => { e.stopPropagation(); openOne(r) }}>{act ? "Review" : "View"}</Button>
      },
    },
  ]

  return (
    <>
      <PageHeader
        title="Approvals"
        actions={<Button icon={FileSearch} disabled={!forMe.length} onClick={() => { const list = [...forMe].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)); openOne(list[0], list) }}>Start reviewing</Button>}
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Waiting for you" value={formatNumber(forMe.length)} icon={UserCheck} tone="warning" meta="Requests made by other admins" />
        <StatCard label="All pending" value={formatNumber(pending.length)} icon={Hourglass} tone="info"
          meta={<><span className="font-medium text-ink">{pending.filter((r) => r.maker === me).length}</span> made by you</>} />
        <StatCard label="Approved" value={formatNumber(recent.filter((r) => r.status === "Approved").length)} icon={CheckCircle2} tone="success" meta="Last 7 days" />
        <StatCard label="Rejected" value={formatNumber(recent.filter((r) => r.status === "Rejected").length)} icon={XCircle} tone="danger" meta="Last 7 days" />
      </div>

      {awaitingWd.length > 0 && (
        <Link to="/withdrawals" className="flex items-center gap-3 rounded-card border border-line bg-surface px-card py-4 transition-colors hover:bg-subtle">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-warning-bg text-warning-text"><ClipboardCheck className="size-5" /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-body-strong">{awaitingWd.length} withdrawals waiting for a 2nd approval</span>
            <span className="block text-caption text-muted">They're reviewed on the Withdrawals page</span>
          </span>
          <ArrowRight className="size-4 text-muted" />
        </Link>
      )}

      <Card flush>
        <FilterBar>
          <Input icon={Search} placeholder="Search request or admin" value={q} onChange={(e) => setQ(e.target.value)} className="w-full sm:w-64" />
          <Select value={status} onChange={setStatus}
            options={[
              { value: "mine", label: "Waiting for me", count: forMe.length },
              { value: "byme", label: "Requested by me", count: requests.filter((r) => r.maker === me).length },
              { value: "all", label: "All status", count: requests.length },
              ...APPROVAL_STATUSES.map((s) => ({ value: s, label: s, count: requests.filter((r) => r.status === s).length })),
            ]} />
          <Select value={type} onChange={setType} options={[{ value: "all", label: "All types" }, ...Object.entries(APPROVAL_TYPES).map(([k, t]) => ({ value: k, label: t.label }))]} />
          {hasFilters && <Button variant="ghost" onClick={() => { setQ(""); setStatus("mine"); setType("all") }}>Clear filters</Button>}
          <span className="ml-auto text-caption text-muted">Requests expire after 48h</span>
        </FilterBar>
        <DataTable
          columns={columns}
          rows={filtered}
          onRowClick={(r) => openOne(r)}
          empty={{ icon: CheckCircle2, title: status === "mine" ? "All caught up" : "No requests found", text: status === "mine" ? "Nothing is waiting for your approval." : "Try changing the filters." }}
        />
      </Card>

      {open && <ApprovalModal id={open.id} queue={open.queue} onNavigate={(id) => setOpen((o) => ({ ...o, id }))} onClose={() => setOpen(null)} />}
    </>
  )
}
