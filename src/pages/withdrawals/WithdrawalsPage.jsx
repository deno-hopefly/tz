import { useMemo, useState } from "react"
import { CheckCircle2, Download, FileSearch, Hourglass, Info, Search, Send, UsersRound } from "lucide-react"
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
import { RiskBadge, WaitingTime, WithdrawMethod } from "@/components/withdrawals/withdrawalUi"
import WithdrawalReviewModal from "@/components/withdrawals/WithdrawalReviewModal"
import { DUAL_APPROVAL_LIMIT } from "@/data/withdrawals.mock"
import { NEEDS_ACTION, useWithdrawalsStore } from "@/store/withdrawals.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney, formatNumber } from "@/utils/format"
import FilterBar from "@/components/ui/FilterBar"

const PAGE_SIZE = 10
const STATUSES = ["Pending review", "Awaiting 2nd approval", "Processing", "Completed", "Rejected", "Failed"]
const sum = (list) => list.reduce((s, w) => s + w.amount, 0)

export default function WithdrawalsPage() {
  const withdrawals = useWithdrawalsStore((s) => s.withdrawals)
  const [status, setStatus] = useState("needs-action")
  const [method, setMethod] = useState("all")
  const [risk, setRisk] = useState("all")
  const [q, setQ] = useState("")
  const [range, setRange] = useState(null)
  const [page, setPage] = useState(1)
  const [review, setReview] = useState(null) // { id, queue: [ids] }
  const set = (fn) => (v) => { fn(v); setPage(1) }

  const countOf = (s) => withdrawals.filter((w) => w.status === s).length
  const filtered = useMemo(
    () =>
      withdrawals
        .filter((w) =>
          (status === "all" || (status === "needs-action" ? NEEDS_ACTION.includes(w.status) : w.status === status)) &&
          (method === "all" || w.method === method) &&
          (risk === "all" || w.risk === risk) &&
          inDateRange(w.requestedAt, range) &&
          `${w.id} ${w.userName} ${w.userId} ${w.destination.address || ""} ${w.destination.bank || ""}`.toLowerCase().includes(q.toLowerCase()))
        // queue views: oldest first (FIFO). history views: newest first.
        .sort((a, b) => (status === "needs-action" || status === "Pending review" ? 1 : -1) * (new Date(a.requestedAt) - new Date(b.requestedAt))),
    [withdrawals, status, method, risk, range, q],
  )
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = q || status !== "needs-action" || method !== "all" || risk !== "all" || range
  const reset = () => { setQ(""); setStatus("needs-action"); setMethod("all"); setRisk("all"); setRange(null); setPage(1) }

  const pending = withdrawals.filter((w) => w.status === "Pending review")
  const awaiting = withdrawals.filter((w) => w.status === "Awaiting 2nd approval")
  const processing = withdrawals.filter((w) => w.status === "Processing")
  const completed = withdrawals.filter((w) => w.status === "Completed")

  const openReview = (w, list = filtered) => setReview({ id: w.id, queue: list.map((x) => x.id) })
  const actionQueue = withdrawals.filter((w) => NEEDS_ACTION.includes(w.status)).sort((a, b) => new Date(a.requestedAt) - new Date(b.requestedAt))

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
    { key: "method", header: "Destination", render: (r) => <WithdrawMethod w={r} /> },
    { key: "risk", header: "Risk", render: (r) => <RiskBadge risk={r.risk} /> },
    { key: "requested", header: "Requested", render: (r) => <span className="text-secondary">{formatDate(r.requestedAt)}</span> },
    { key: "waiting", header: "Waiting", render: (r) => (NEEDS_ACTION.includes(r.status) ? <WaitingTime since={r.requestedAt} /> : <span className="text-muted">—</span>) },
    {
      key: "status", header: "Status", mobileRender: (r) => <StatusBadge status={r.status} label={r.status === "Awaiting 2nd approval" ? "2nd approval" : undefined} />,
      render: (r) => (
        <span className="flex flex-col items-start gap-1">
          <StatusBadge status={r.status} />
          {r.amount >= DUAL_APPROVAL_LIMIT && NEEDS_ACTION.includes(r.status) && (
            <span className="text-caption text-muted tabular">{r.approvals.length}/2 approvals</span>
          )}
        </span>
      ),
    },
    {
      key: "amount", header: "Amount", align: "right", mobileRender: (r) => <span className="text-body-strong">{formatMoney(r.amount, r.currency)}</span>,
      render: (r) => (
        <span className="flex flex-col items-end">
          <span className="text-body-strong">{formatMoney(r.amount, r.currency)}</span>
          <span className="text-caption text-muted">Fee {formatMoney(r.fee, r.currency)}</span>
        </span>
      ),
    },
    {
      key: "action", header: "", align: "right",
      render: (r) => (
        <Button variant={NEEDS_ACTION.includes(r.status) ? "primary" : "secondary"} size="sm" onClick={(e) => { e.stopPropagation(); openReview(r) }}>
          {NEEDS_ACTION.includes(r.status) ? "Review" : "View"}
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Withdrawals"
        subtitle="Approve or reject money leaving TizoPay"
        actions={
          <>
            <Button variant="secondary" icon={Download} className="max-md:hidden" onClick={() => toast.success("Export started", `${filtered.length} withdrawals · CSV`)}>Export</Button>
            <Button icon={FileSearch} disabled={!actionQueue.length} onClick={() => openReview(actionQueue[0], actionQueue)}>Start reviewing</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Pending review" value={formatNumber(pending.length)} icon={Hourglass} tone="warning"
          meta={<><span className="font-medium text-ink">{formatMoney(sum(pending))}</span> waiting</>} />
        <StatCard label="Awaiting 2nd approval" value={formatNumber(awaiting.length)} icon={UsersRound} tone="info"
          meta={<>Over {formatMoney(DUAL_APPROVAL_LIMIT)} · needs a second admin</>} />
        <StatCard label="Processing" value={formatNumber(processing.length)} icon={Send} tone="brand"
          meta={<><span className="font-medium text-ink">{formatMoney(sum(processing))}</span> with bank / network</>} />
        <StatCard label="Completed" value={formatNumber(completed.length)} icon={CheckCircle2} tone="success"
          meta={<><span className="font-medium text-ink">{formatMoney(sum(completed))}</span> paid out</>} />
      </div>

      <Card flush footer={<Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />}>
        <FilterBar>
          <Input icon={Search} placeholder="Search ID, user, bank or address" value={q} onChange={(e) => set(setQ)(e.target.value)} className="w-full sm:w-64" />
          <Select value={status} onChange={set(setStatus)}
            options={[
              { value: "needs-action", label: "Needs action", count: pending.length + awaiting.length },
              { value: "all", label: "All status", count: withdrawals.length },
              ...STATUSES.map((s) => ({ value: s, label: s, count: countOf(s) })),
            ]} />
          <Select value={method} onChange={set(setMethod)}
            options={[{ value: "all", label: "All methods" }, { value: "bank", label: "Bank transfer" }, { value: "crypto", label: "Crypto (USDT)" }]} />
          <Select value={risk} onChange={set(setRisk)}
            options={[{ value: "all", label: "All risk" }, ...["High", "Medium", "Low"].map((r) => ({ value: r, label: `${r} risk`, count: withdrawals.filter((w) => w.risk === r && NEEDS_ACTION.includes(w.status)).length }))]} />
          <DateRangeFilter label="Requested" value={range} onChange={set(setRange)} />
          {hasFilters && <Button variant="ghost" onClick={reset}>Clear filters</Button>}
          <span className="ml-auto flex items-center gap-1.5 text-caption text-muted">
            <Info className="size-3.5" /> {formatMoney(DUAL_APPROVAL_LIMIT)}+ needs 2 approvals
          </span>
          <Button variant="secondary" icon={Download} className="md:hidden" onClick={() => toast.success("Export started", `${filtered.length} withdrawals · CSV`)}>Export</Button>
        </FilterBar>

        <DataTable
          columns={columns}
          rows={rows}
          onRowClick={(r) => openReview(r)}
          empty={{
            icon: CheckCircle2,
            title: status === "needs-action" ? "All caught up" : "No withdrawals found",
            text: status === "needs-action" ? "No withdrawal is waiting for approval." : "Try changing the filters.",
          }}
        />
      </Card>

      {review && (
        <WithdrawalReviewModal
          id={review.id}
          queue={review.queue}
          onNavigate={(id) => setReview((r) => ({ ...r, id }))}
          onClose={() => setReview(null)}
        />
      )}
    </>
  )
}
