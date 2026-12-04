import { useMemo, useState } from "react"
import { ArrowDownLeft, ArrowUpRight, Download, Hourglass, Search, XCircle } from "lucide-react"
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
import { TxnAmount, TxnType } from "@/components/transactions/txnUi"
import TransactionModal from "@/components/transactions/TransactionModal"
import { TXN_TYPES } from "@/data/transactions.mock"
import { useTransactionsStore } from "@/store/transactions.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney, formatNumber } from "@/utils/format"
import FilterBar from "@/components/ui/FilterBar"

const PAGE_SIZE = 12
const STATUSES = ["Completed", "Processing", "Pending", "Failed", "Refunded", "Cancelled"]
const CATEGORIES = [...new Set(Object.values(TXN_TYPES).map((t) => t.category))]

const usd = (t) => t.amount // mock: USD and USDT counted 1:1 (API will return USD value)

export default function TransactionsPage() {
  const transactions = useTransactionsStore((s) => s.transactions)
  const [q, setQ] = useState("")
  const [category, setCategory] = useState("all")
  const [type, setType] = useState("all")
  const [status, setStatus] = useState("all")
  const [currency, setCurrency] = useState("all")
  const [direction, setDirection] = useState("all")
  const [range, setRange] = useState(null)
  const [page, setPage] = useState(1)
  const [openId, setOpenId] = useState(null)
  const set = (fn) => (v) => { fn(v); setPage(1) }

  const filtered = useMemo(
    () =>
      transactions.filter((t) =>
        (category === "all" || TXN_TYPES[t.type].category === category) &&
        (type === "all" || t.type === type) &&
        (status === "all" || t.status === status) &&
        (currency === "all" || t.currency === currency) &&
        (direction === "all" || t.direction === direction) &&
        inDateRange(t.date, range) &&
        `${t.id} ${t.userName} ${t.userId} ${t.description} ${t.providerRef}`.toLowerCase().includes(q.toLowerCase())),
    [transactions, q, category, type, status, currency, direction, range],
  )
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = q || category !== "all" || type !== "all" || status !== "all" || currency !== "all" || direction !== "all" || range
  const reset = () => {
    setQ(""); setCategory("all"); setType("all"); setStatus("all"); setCurrency("all"); setDirection("all"); setRange(null); setPage(1)
  }

  // KPIs follow the current filters (industry standard: numbers match the table)
  const done = filtered.filter((t) => t.status === "Completed")
  const inflow = done.filter((t) => t.direction === "in").reduce((s, t) => s + usd(t), 0)
  const outflow = done.filter((t) => t.direction === "out").reduce((s, t) => s + usd(t), 0)
  const fees = done.reduce((s, t) => s + t.fee, 0)
  const pendingCount = filtered.filter((t) => t.status === "Pending" || t.status === "Processing").length
  const failedCount = filtered.filter((t) => t.status === "Failed").length
  const successRate = filtered.length ? Math.round((done.length / filtered.length) * 100) : 0

  const typeOptions = Object.entries(TXN_TYPES)
    .filter(([, t]) => category === "all" || t.category === category)
    .map(([value, t]) => ({ value, label: t.label, count: transactions.filter((x) => x.type === value).length }))

  const columns = [
    { key: "type", header: "Transaction", render: (r) => <TxnType txn={r} /> },
    {
      key: "user", header: "User",
      render: (r) => (
        <span className="flex items-center gap-2.5">
          <Avatar name={r.userName} />
          <span>
            <span className="block text-body">{r.userName}</span>
            <span className="block text-caption text-muted">{r.userId}</span>
          </span>
        </span>
      ),
    },
    { key: "id", header: "Transaction ID", render: (r) => <span className="font-mono text-caption text-secondary">{r.id}</span> },
    { key: "date", header: "Date", render: (r) => <span className="text-secondary">{formatDate(r.date)}</span> },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "amount", header: "Amount", align: "right", render: (r) => <TxnAmount txn={r} /> },
  ]

  return (
    <>
      <PageHeader
        title="Transactions"
        subtitle="Every money movement across services"
        actions={
          <Button variant="secondary" icon={Download} className="max-md:hidden" onClick={() => toast.success("Export started", `${filtered.length} transactions · CSV will download shortly.`)}>
            Export
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Money in" value={formatMoney(inflow)} icon={ArrowDownLeft} tone="success"
          meta="Deposits, refunds and cashback" />
        <StatCard label="Money out" value={formatMoney(outflow)} icon={ArrowUpRight} tone="brand"
          meta={<>Fees earned <span className="font-medium text-ink">{formatMoney(fees)}</span></>} />
        <StatCard label="Pending / processing" value={formatNumber(pendingCount)} icon={Hourglass} tone="warning"
          meta="Waiting for provider confirmation" />
        <StatCard label="Failed" value={formatNumber(failedCount)} icon={XCircle} tone="danger"
          meta={<>Success rate <span className="font-medium text-ink">{successRate}%</span></>} />
      </div>

      <Card flush footer={<Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />}>
        <FilterBar>
            <Input icon={Search} placeholder="Search ID, user or ref" value={q} onChange={(e) => set(setQ)(e.target.value)} className="w-full sm:w-64" />
            <Select value={category} onChange={(v) => { set(setCategory)(v); setType("all") }}
              options={[{ value: "all", label: "All services" }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]} />
            <Select value={type} onChange={set(setType)} options={[{ value: "all", label: "All types" }, ...typeOptions]} />
            <Select value={status} onChange={set(setStatus)}
              options={[{ value: "all", label: "All status" }, ...STATUSES.map((s) => ({ value: s, label: s, count: transactions.filter((t) => t.status === s).length }))]} />
            <Select value={direction} onChange={set(setDirection)}
              options={[{ value: "all", label: "In & out" }, { value: "in", label: "Money in" }, { value: "out", label: "Money out" }]} />
            <Select value={currency} onChange={set(setCurrency)}
              options={[{ value: "all", label: "All currencies" }, { value: "USD", label: "USD" }, { value: "USDT", label: "USDT" }]} />
            <DateRangeFilter value={range} onChange={set(setRange)} />
            {hasFilters && <Button variant="ghost" onClick={reset}>Clear filters</Button>}
            <span className="ml-auto text-caption text-muted tabular">{formatNumber(filtered.length)} results</span>
          <Button variant="secondary" icon={Download} className="md:hidden" onClick={() => toast.success("Export started", `${filtered.length} transactions · CSV will download shortly.`)}>Export</Button>
        </FilterBar>

        <DataTable
          columns={columns}
          rows={rows}
          onRowClick={(r) => setOpenId(r.id)}
          empty={{ title: "No transactions found", text: "Try another search or clear the filters.", action: hasFilters && <Button variant="secondary" size="sm" onClick={reset}>Clear filters</Button> }}
        />
      </Card>

      {openId && <TransactionModal txnId={openId} onClose={() => setOpenId(null)} />}
    </>
  )
}
