import { useMemo, useState } from "react"
import { AlertTriangle, ArrowDownLeft, CheckCircle2, Download, FileSearch, Loader, Search, XCircle } from "lucide-react"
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
import { Confirmations, DepositSource } from "@/components/deposits/depositUi"
import DepositModal from "@/components/deposits/DepositModal"
import { useDepositsStore } from "@/store/deposits.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney, formatNumber } from "@/utils/format"
import FilterBar from "@/components/ui/FilterBar"

const PAGE_SIZE = 10
const STATUSES = ["Needs review", "Confirming", "Completed", "Failed", "Expired", "Returned"]
const sum = (list) => list.reduce((s, d) => s + d.received, 0)

export default function DepositsPage() {
  const deposits = useDepositsStore((s) => s.deposits)
  const [status, setStatus] = useState("all")
  const [method, setMethod] = useState("all")
  const [q, setQ] = useState("")
  const [range, setRange] = useState(null)
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(null) // { id, queue }
  const set = (fn) => (v) => { fn(v); setPage(1) }

  const filtered = useMemo(
    () =>
      deposits
        .filter((d) =>
          (status === "all" || d.status === status) &&
          (method === "all" || d.method === method) &&
          inDateRange(d.createdAt, range) &&
          `${d.id} ${d.userName} ${d.userId} ${d.reference} ${d.source.txHash || ""} ${d.source.sender || ""}`.toLowerCase().includes(q.toLowerCase()))
        .sort((a, b) => (status === "Needs review" ? 1 : -1) * (new Date(a.createdAt) - new Date(b.createdAt))),
    [deposits, status, method, range, q],
  )
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = q || status !== "all" || method !== "all" || range
  const reset = () => { setQ(""); setStatus("all"); setMethod("all"); setRange(null); setPage(1) }

  const by = (s) => deposits.filter((d) => d.status === s)
  const review = by("Needs review").sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  const confirming = by("Confirming")
  const completed = by("Completed")
  const failed = deposits.filter((d) => ["Failed", "Expired", "Returned"].includes(d.status))

  const openOne = (d, list = filtered) => setOpen({ id: d.id, queue: list.map((x) => x.id) })

  const columns = [
    {
      key: "user", header: "User",
      render: (r) => (
        <span className="flex items-center gap-3">
          <Avatar name={r.userName} />
          <span className="min-w-0">
            <span className="block text-body-strong">{r.userName}</span>
            <span className="block font-mono text-caption text-muted">{r.id}</span>
          </span>
        </span>
      ),
    },
    { key: "source", header: "Source", render: (r) => <DepositSource d={r} /> },
    { key: "date", header: "Received", render: (r) => <span className="text-secondary">{formatDate(r.createdAt)}</span> },
    {
      key: "status", header: "Status",
      render: (r) => (
        <span className="flex flex-col items-start gap-1">
          <StatusBadge status={r.status} />
          {r.status === "Confirming" && <Confirmations source={r.source} compact />}
          {r.status === "Needs review" && <span className="max-w-48 truncate text-caption text-warning-text">{r.issue}</span>}
        </span>
      ),
    },
    {
      key: "amount", header: "Amount", align: "right",
      render: (r) => (
        <span className="flex flex-col items-end">
          <span className="text-body-strong text-success-text">+{formatMoney(r.received, r.currency)}</span>
          {r.received !== r.expected && <span className="text-caption text-warning-text">Expected {formatMoney(r.expected, r.currency)}</span>}
        </span>
      ),
    },
    {
      key: "action", header: "", align: "right",
      render: (r) => (
        <Button variant={r.status === "Needs review" ? "primary" : "secondary"} size="sm" onClick={(e) => { e.stopPropagation(); openOne(r) }}>
          {r.status === "Needs review" ? "Review" : "View"}
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Deposits"
        subtitle="Money coming into TizoPay"
        actions={
          <>
            <Button variant="secondary" icon={Download} className="max-md:hidden" onClick={() => toast.success("Export started", `${filtered.length} deposits · CSV`)}>Export</Button>
            <Button icon={FileSearch} disabled={!review.length} onClick={() => openOne(review[0], review)}>Review unmatched</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Needs review" value={formatNumber(review.length)} icon={AlertTriangle} tone="warning"
          meta={<><span className="font-medium text-ink">{formatMoney(sum(review))}</span> not credited yet</>} />
        <StatCard label="Confirming" value={formatNumber(confirming.length)} icon={Loader} tone="info"
          meta="Waiting for blockchain confirmations" />
        <StatCard label="Credited" value={formatMoney(sum(completed))} icon={ArrowDownLeft} tone="success"
          meta={<><span className="font-medium text-ink">{completed.length}</span> deposits completed</>} />
        <StatCard label="Failed / expired" value={formatNumber(failed.length)} icon={XCircle} tone="danger"
          meta="Includes returned transfers" />
      </div>

      <Card flush footer={<Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />}>
        <FilterBar>
          <Input icon={Search} placeholder="Search ID, user, reference or tx hash" value={q} onChange={(e) => set(setQ)(e.target.value)} className="w-full sm:w-72" />
          <Select value={status} onChange={set(setStatus)}
            options={[{ value: "all", label: "All status", count: deposits.length }, ...STATUSES.map((s) => ({ value: s, label: s, count: by(s).length }))]} />
          <Select value={method} onChange={set(setMethod)}
            options={[
              { value: "all", label: "All methods" },
              { value: "crypto", label: "Crypto (USDT)", count: deposits.filter((d) => d.method === "crypto").length },
              { value: "bank", label: "Bank transfer", count: deposits.filter((d) => d.method === "bank").length },
              { value: "card", label: "Card", count: deposits.filter((d) => d.method === "card").length },
            ]} />
          <DateRangeFilter label="Received" value={range} onChange={set(setRange)} />
          {hasFilters && <Button variant="ghost" onClick={reset}>Clear filters</Button>}
          <span className="ml-auto text-caption text-muted tabular">{formatNumber(filtered.length)} results</span>
          <Button variant="secondary" icon={Download} className="md:hidden" onClick={() => toast.success("Export started", `${filtered.length} deposits · CSV`)}>Export</Button>
        </FilterBar>

        <DataTable
          columns={columns}
          rows={rows}
          onRowClick={(r) => openOne(r)}
          empty={{ icon: CheckCircle2, title: "No deposits found", text: "Try changing the filters." }}
        />
      </Card>

      {open && (
        <DepositModal
          id={open.id}
          queue={open.queue}
          onNavigate={(id) => setOpen((o) => ({ ...o, id }))}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  )
}
