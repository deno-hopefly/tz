import { useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { CheckCircle2, Download, Hourglass, Percent, Search, Smartphone, XCircle } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import StatCard from "@/components/ui/StatCard"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Select from "@/components/ui/Select"
import Tabs from "@/components/ui/Tabs"
import DateRangeFilter, { inDateRange } from "@/components/ui/DateRangeFilter"
import DataTable from "@/components/ui/DataTable"
import Pagination from "@/components/ui/Pagination"
import StatusBadge from "@/components/ui/StatusBadge"
import Avatar from "@/components/ui/Avatar"
import ServiceOrderModal from "@/components/services/ServiceOrderModal"
import ProvidersTable from "@/components/services/ProvidersTable"
import { WaitingTime } from "@/components/withdrawals/withdrawalUi"
import { RECHARGE_CATEGORIES } from "@/data/recharge.mock"
import { useRechargeStore } from "@/store/recharge.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney, formatNumber } from "@/utils/format"
import FilterBar from "@/components/ui/FilterBar"

const PAGE_SIZE = 12
const STATUSES = ["Success", "Pending", "Failed", "Refunded"]
const DAY = 24 * 3600000
const local = (o) => formatMoney(o.amount, o.currency)

function Orders() {
  const orders = useRechargeStore((s) => s.orders)
  const updateOrder = useRechargeStore((s) => s.updateOrder)
  const [q, setQ] = useState("")
  const [status, setStatus] = useState("all")
  const [category, setCategory] = useState("all")
  const [range, setRange] = useState(null)
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(null)
  const set = (fn) => (v) => { fn(v); setPage(1) }

  const filtered = useMemo(
    () => orders
      .filter((o) =>
        (status === "all" || (status === "attention" ? ["Pending", "Failed"].includes(o.status) : o.status === status)) &&
        (category === "all" || o.category === category) &&
        inDateRange(o.createdAt, range) &&
        `${o.id} ${o.userName} ${o.provider} ${o.account} ${o.providerRef || ""}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [orders, status, category, range, q],
  )
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = q || status !== "all" || category !== "all" || range
  const openOne = (o) => setOpen({ id: o.id, queue: filtered.map((x) => x.id) })
  const current = open && orders.find((o) => o.id === open.id)

  const columns = [
    {
      key: "user", header: "User",
      render: (o) => (
        <span className="flex items-center gap-3">
          <Avatar name={o.userName} />
          <span className="min-w-0">
            <span className="block text-body-strong">{o.userName}</span>
            <span className="block font-mono text-caption text-muted">{o.id}</span>
          </span>
        </span>
      ),
    },
    { key: "p", header: "Operator / biller", render: (o) => <span className="flex flex-col"><span className="text-body-strong">{o.provider}</span><span className="text-caption text-muted">{o.category}</span></span> },
    { key: "acc", header: "Number / account", render: (o) => <span className="font-mono text-caption text-secondary">{o.account}</span> },
    { key: "d", header: "Date", render: (o) => o.status === "Pending" ? <WaitingTime since={o.createdAt} /> : <span className="text-secondary">{formatDate(o.createdAt)}</span> },
    {
      key: "s", header: "Status",
      render: (o) => (
        <span className="flex flex-col items-start gap-1">
          <StatusBadge status={o.status} />
          {o.failureReason && <span className="max-w-44 truncate text-caption text-danger-text">{o.failureReason}</span>}
        </span>
      ),
    },
    {
      key: "amt", header: "Amount", align: "right",
      render: (o) => <span className="flex flex-col items-end"><span className="text-body-strong tabular">{local(o)}</span><span className="text-caption text-muted tabular">{formatMoney(o.paidUsd)}</span></span>,
    },
    {
      key: "a", header: "", align: "right",
      render: (o) => {
        const act = ["Pending", "Failed"].includes(o.status)
        return <Button variant={act ? "primary" : "secondary"} size="sm" onClick={(e) => { e.stopPropagation(); openOne(o) }}>{act ? "Resolve" : "View"}</Button>
      },
    },
  ]

  return (
    <>
      <FilterBar>
        <Input icon={Search} placeholder="Search order, user, number or ref" value={q} onChange={(e) => set(setQ)(e.target.value)} className="w-full sm:w-64" />
        <Select value={status} onChange={set(setStatus)}
          options={[
            { value: "all", label: "All status", count: orders.length },
            { value: "attention", label: "Needs attention", count: orders.filter((o) => ["Pending", "Failed"].includes(o.status)).length },
            ...STATUSES.map((s) => ({ value: s, label: s, count: orders.filter((o) => o.status === s).length })),
          ]} />
        <Select value={category} onChange={set(setCategory)} options={[{ value: "all", label: "All categories" }, ...RECHARGE_CATEGORIES.map((c) => ({ value: c, label: c }))]} />
        <DateRangeFilter label="Date" value={range} onChange={set(setRange)} />
        {hasFilters && <Button variant="ghost" onClick={() => { setQ(""); setStatus("all"); setCategory("all"); setRange(null); setPage(1) }}>Clear filters</Button>}
        <span className="ml-auto text-caption text-muted tabular">{formatNumber(filtered.length)} orders</span>
        <Button variant="secondary" icon={Download} className="md:hidden" onClick={() => toast.success("Export started", `${orders.length} orders · CSV`)}>Export</Button>
      </FilterBar>
      <DataTable columns={columns} rows={rows} onRowClick={openOne} empty={{ icon: Smartphone, title: "No orders found", text: "Try changing the filters." }} />
      <div className="border-t border-line px-card py-3 empty:hidden max-md:border-0 max-md:px-0 max-md:pt-3"><Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} /></div>

      {current && (
        <ServiceOrderModal
          service="Recharge"
          order={current}
          title={`${current.provider} · ${local(current)}`}
          details={[
            { label: "Category", value: current.category },
            { label: current.accountLabel, value: current.account, copy: current.account, mono: true },
            { label: "Plan", value: current.plan || "Bill payment" },
            { label: "Amount", value: local(current) },
          ]}
          queue={open.queue}
          onNavigate={(id) => setOpen((x) => ({ ...x, id }))}
          onClose={() => setOpen(null)}
          onUpdate={updateOrder}
          onRetry={async (o) => {
            await new Promise((r) => setTimeout(r, 900)) // TODO: API - re-query aggregator
            const n = Number(o.id.slice(-1))
            return n % 3 === 0 ? null : n % 3 === 1 ? { status: "Success", providerRef: `OP${Date.now().toString(36).toUpperCase()}` } : { status: "Failed", failureReason: "Operator timeout" }
          }}
        />
      )}
    </>
  )
}

export default function RechargePage() {
  const orders = useRechargeStore((s) => s.orders)
  const providers = useRechargeStore((s) => s.providers)
  const updateProvider = useRechargeStore((s) => s.updateProvider)
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") === "providers" ? "providers" : "orders"

  const today = orders.filter((o) => Date.now() - new Date(o.createdAt) < DAY)
  const done = today.filter((o) => o.status !== "Pending")
  const ok = done.filter((o) => o.status === "Success")
  const pending = orders.filter((o) => o.status === "Pending")
  const failed = orders.filter((o) => o.status === "Failed")
  const commission = orders.filter((o) => o.status === "Success").reduce((s, o) => s + o.commission, 0)
  const down = providers.filter((p) => !p.enabled)

  return (
    <>
      <PageHeader title="Recharge & bills"
        actions={<Button variant="secondary" icon={Download} className="max-md:hidden" onClick={() => toast.success("Export started", `${orders.length} orders · CSV`)}>Export</Button>} />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Orders today" value={formatNumber(today.length)} icon={Smartphone} tone="brand"
          meta={<><span className="font-medium text-ink">{formatMoney(today.reduce((s, o) => s + o.paidUsd, 0))}</span> paid</>} />
        <StatCard label="Success rate (24h)" value={`${done.length ? ((ok.length / done.length) * 100).toFixed(1) : 0}%`} icon={CheckCircle2} tone="success"
          meta={down.length ? <span className="text-danger-text">{down.length} provider off</span> : "All providers live"} />
        <StatCard label="Needs attention" value={formatNumber(pending.length + failed.length)} icon={pending.length ? Hourglass : XCircle} tone="warning"
          meta={<><span className="font-medium text-ink">{pending.length}</span> pending · <span className="font-medium text-ink">{failed.length}</span> failed, not refunded</>} />
        <StatCard label="Commission earned" value={formatMoney(commission)} icon={Percent} tone="info" meta="From successful orders" />
      </div>

      <Card flush>
        <Tabs value={tab} onChange={(v) => setParams(v === "orders" ? {} : { tab: v }, { replace: true })}
          items={[{ value: "orders", label: "Orders", count: orders.length }, { value: "providers", label: "Operators & billers", count: providers.length }]} />
        {tab === "orders" ? <Orders /> : <ProvidersTable providers={providers} nameLabel="Operator / biller" onToggle={(id, on) => updateProvider(id, { enabled: on, note: on ? undefined : "Turned off by admin" })} />}
      </Card>
    </>
  )
}
