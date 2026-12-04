import { useMemo, useState } from "react"
import { AlertTriangle, ArrowUpRight, CheckCircle2, Download, FileSearch, Search, ShieldAlert, ShieldCheck } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import StatCard from "@/components/ui/StatCard"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Select from "@/components/ui/Select"
import DateRangeFilter, { inDateRange } from "@/components/ui/DateRangeFilter"
import DataTable from "@/components/ui/DataTable"
import Pagination from "@/components/ui/Pagination"
import StatusBadge from "@/components/ui/StatusBadge"
import Avatar from "@/components/ui/Avatar"
import { RiskBadge, WaitingTime } from "@/components/withdrawals/withdrawalUi"
import RiskAlertModal from "@/components/risk/RiskAlertModal"
import { ALERT_STATUSES, OPEN_STATUSES, RISK_RULES, riskLevel } from "@/data/risk.mock"
import { useRiskStore } from "@/store/risk.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney, formatNumber } from "@/utils/format"
import FilterBar from "@/components/ui/FilterBar"

const PAGE_SIZE = 10

export default function RiskAlertsPage() {
  const alerts = useRiskStore((s) => s.alerts)
  const [status, setStatus] = useState("open")
  const [level, setLevel] = useState("all")
  const [rule, setRule] = useState("all")
  const [q, setQ] = useState("")
  const [range, setRange] = useState(null)
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(null)
  const set = (fn) => (v) => { fn(v); setPage(1) }

  const isOpen = (a) => OPEN_STATUSES.includes(a.status)
  const filtered = useMemo(
    () => alerts
      .filter((a) =>
        (status === "all" || (status === "open" ? isOpen(a) : a.status === status)) &&
        (level === "all" || riskLevel(a.score) === level) &&
        (rule === "all" || a.rule === rule) &&
        inDateRange(a.createdAt, range) &&
        `${a.id} ${a.userName} ${a.userId} ${a.ruleName}`.toLowerCase().includes(q.toLowerCase()))
      // open queue: highest score first. history: newest first.
      .sort((x, y) => (status === "open" ? y.score - x.score : new Date(y.createdAt) - new Date(x.createdAt))),
    [alerts, status, level, rule, range, q],
  )
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = q || status !== "open" || level !== "all" || rule !== "all" || range
  const reset = () => { setQ(""); setStatus("open"); setLevel("all"); setRule("all"); setRange(null); setPage(1) }

  const openList = alerts.filter(isOpen).sort((x, y) => y.score - x.score)
  const high = openList.filter((a) => a.score >= 70)
  const escalated = alerts.filter((a) => a.status === "Escalated")
  const closed = alerts.filter((a) => !isOpen(a))
  const dismissed = closed.filter((a) => a.status === "Dismissed")
  const openOne = (a, list = filtered) => setOpen({ id: a.id, queue: list.map((x) => x.id) })

  const columns = [
    {
      key: "alert", header: "Alert",
      render: (a) => (
        <span className="min-w-0">
          <span className="block text-body-strong">{a.ruleName}</span>
          <span className="block max-w-72 truncate text-caption text-muted">{a.id} · {a.summary}</span>
        </span>
      ),
    },
    {
      key: "user", header: "User",
      render: (a) => (
        <span className="flex items-center gap-3">
          <Avatar name={a.userName} />
          <span className="min-w-0">
            <span className="block text-body-strong">{a.userName}</span>
            <span className="block font-mono text-caption text-muted">{a.userId}</span>
          </span>
        </span>
      ),
    },
    { key: "score", header: "Risk", render: (a) => <RiskBadge risk={riskLevel(a.score)} score={a.score} /> },
    { key: "amount", header: "Amount", align: "right", render: (a) => a.amount ? <span className="text-body-strong tabular">{formatMoney(a.amount)}</span> : <span className="text-muted">—</span> },
    {
      key: "status", header: "Status",
      render: (a) => (
        <span className="flex flex-col items-start gap-1">
          <StatusBadge status={a.status} />
          {a.assignee && <span className="text-caption text-muted">{a.assignee}</span>}
        </span>
      ),
    },
    { key: "created", header: "Raised", render: (a) => isOpen(a) ? <WaitingTime since={a.createdAt} /> : <span className="text-secondary">{formatDate(a.createdAt)}</span> },
    {
      key: "action", header: "", align: "right",
      render: (a) => (
        <Button variant={isOpen(a) ? "primary" : "secondary"} size="sm" onClick={(e) => { e.stopPropagation(); openOne(a) }}>
          {isOpen(a) ? "Review" : "View"}
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Risk alerts"
        actions={
          <>
            <Button variant="secondary" icon={Download} className="max-md:hidden" onClick={() => toast.success("Export started", `${filtered.length} alerts · CSV`)}>Export</Button>
            <Button icon={FileSearch} disabled={!openList.length} onClick={() => openOne(openList[0], openList)}>Start reviewing</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Open alerts" value={formatNumber(openList.length)} icon={AlertTriangle} tone="warning"
          meta={<><span className="font-medium text-ink">{openList.filter((a) => a.status === "New").length}</span> not picked up yet</>} />
        <StatCard label="High risk open" value={formatNumber(high.length)} icon={ShieldAlert} tone="danger" meta="Score 70 or more" />
        <StatCard label="Escalated" value={formatNumber(escalated.length)} icon={ArrowUpRight} tone="info" meta="With the compliance team" />
        <StatCard label="False positive rate" value={`${closed.length ? Math.round((dismissed.length / closed.length) * 100) : 0}%`} icon={ShieldCheck} tone="success"
          meta={<><span className="font-medium text-ink">{dismissed.length}</span> of {closed.length} closed alerts</>} />
      </div>

      <Card flush footer={<Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />}>
        <FilterBar>
          <Input icon={Search} placeholder="Search alert, user or rule" value={q} onChange={(e) => set(setQ)(e.target.value)} className="w-full sm:w-64" />
          <Select value={status} onChange={set(setStatus)}
            options={[
              { value: "open", label: "Open", count: openList.length },
              { value: "all", label: "All status", count: alerts.length },
              ...ALERT_STATUSES.map((s) => ({ value: s, label: s, count: alerts.filter((a) => a.status === s).length })),
            ]} />
          <Select value={level} onChange={set(setLevel)}
            options={[{ value: "all", label: "All risk" }, ...["High", "Medium", "Low"].map((l) => ({ value: l, label: `${l} risk`, count: alerts.filter((a) => riskLevel(a.score) === l && isOpen(a)).length }))]} />
          <Select value={rule} onChange={set(setRule)} options={[{ value: "all", label: "All rules" }, ...RISK_RULES.map((r) => ({ value: r.key, label: r.name }))]} />
          <DateRangeFilter label="Raised" value={range} onChange={set(setRange)} />
          {hasFilters && <Button variant="ghost" onClick={reset}>Clear filters</Button>}
          <span className="ml-auto text-caption text-muted tabular">{formatNumber(filtered.length)} results</span>
          <Button variant="secondary" icon={Download} className="md:hidden" onClick={() => toast.success("Export started", `${filtered.length} alerts · CSV`)}>Export</Button>
        </FilterBar>
        <DataTable
          columns={columns}
          rows={rows}
          onRowClick={(a) => openOne(a)}
          empty={{
            icon: CheckCircle2,
            title: status === "open" ? "All caught up" : "No alerts found",
            text: status === "open" ? "No risk alert is waiting." : "Try changing the filters.",
          }}
        />
      </Card>

      {open && <RiskAlertModal id={open.id} queue={open.queue} onNavigate={(id) => setOpen((o) => ({ ...o, id }))} onClose={() => setOpen(null)} />}
    </>
  )
}
