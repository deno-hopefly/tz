import { useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { CheckCircle2, Download, Eye, EyeOff, Gift, Hourglass, Percent, Search, Send, ShoppingBag } from "lucide-react"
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
import { CopyButton } from "@/components/ui/DetailList"
import ServiceOrderModal from "@/components/services/ServiceOrderModal"
import ProvidersTable from "@/components/services/ProvidersTable"
import { WaitingTime } from "@/components/withdrawals/withdrawalUi"
import { VOUCHER_CATEGORIES } from "@/data/vouchers.mock"
import { useVouchersStore } from "@/store/vouchers.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney, formatNumber } from "@/utils/format"
import FilterBar from "@/components/ui/FilterBar"

const PAGE_SIZE = 12
const STATUSES = ["Delivered", "Pending", "Failed", "Refunded"]
const DAY = 24 * 3600000
const mask = (c) => c.replace(/[A-Z0-9](?=.{5})/g, "•")

/** Voucher code: hidden by default. Revealing is logged (codes are cash). */
function VoucherCode({ o }) {
  const me = useAuthStore((s) => s.user?.name)
  const [shown, setShown] = useState(false)
  const resend = () => toast.success("Voucher re-sent", `${o.recipient || "User's email"} · logged in audit`)
  if (!o.code) return null
  return (
    <div className="flex flex-col gap-3 rounded-sm border border-line p-4">
      <span className="text-caption text-muted">Voucher code</span>
      <div className="flex items-center gap-2 rounded-sm bg-subtle px-3 py-2.5">
        <span className="min-w-0 flex-1 font-mono text-body-strong tracking-wider break-all tabular">{shown ? o.code : mask(o.code)}</span>
        {shown && <CopyButton value={o.code} />}
      </div>
      <div className="flex gap-2 [&>*]:flex-1 [&>*]:justify-center">
        <Button variant="secondary" size="sm" icon={shown ? EyeOff : Eye}
          onClick={() => { if (!shown) toast.info("Code revealed", `Logged in audit as ${me}`); setShown((v) => !v) }}>
          {shown ? "Hide" : "Reveal"}
        </Button>
        {o.status === "Delivered" && <Button variant="secondary" size="sm" icon={Send} onClick={resend}>Resend</Button>}
      </div>
      <span className="text-caption text-muted">
        {o.redeemed ? "Already redeemed at the brand." : "Not redeemed yet."} Codes work like cash. Never share them in chat.
      </span>
    </div>
  )
}

function Orders() {
  const orders = useVouchersStore((s) => s.orders)
  const updateOrder = useVouchersStore((s) => s.updateOrder)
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
        `${o.id} ${o.userName} ${o.brand} ${o.providerRef || ""} ${o.recipient || ""}`.toLowerCase().includes(q.toLowerCase()))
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
    { key: "b", header: "Voucher", render: (o) => <span className="flex flex-col"><span className="text-body-strong">{o.brand}</span><span className="text-caption text-muted">{formatMoney(o.unit)}{o.qty > 1 && ` × ${o.qty}`} · {o.category}</span></span> },
    { key: "to", header: "Sent to", render: (o) => <span className="text-secondary">{o.recipient || "Self"}</span> },
    { key: "d", header: "Date", render: (o) => o.status === "Pending" ? <WaitingTime since={o.createdAt} /> : <span className="text-secondary">{formatDate(o.createdAt)}</span> },
    {
      key: "s", header: "Status",
      render: (o) => (
        <span className="flex flex-col items-start gap-1">
          <StatusBadge status={o.status} />
          {o.failureReason && <span className="max-w-44 truncate text-caption text-danger-text">{o.failureReason}</span>}
          {o.redeemed && <span className="text-caption text-muted">Redeemed</span>}
        </span>
      ),
    },
    { key: "amt", header: "Amount", align: "right", render: (o) => <span className="text-body-strong tabular">{formatMoney(o.amount)}</span> },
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
        <Input icon={Search} placeholder="Search order, user, brand or email" value={q} onChange={(e) => set(setQ)(e.target.value)} className="w-full sm:w-64" />
        <Select value={status} onChange={set(setStatus)}
          options={[
            { value: "all", label: "All status", count: orders.length },
            { value: "attention", label: "Needs attention", count: orders.filter((o) => ["Pending", "Failed"].includes(o.status)).length },
            ...STATUSES.map((s) => ({ value: s, label: s, count: orders.filter((o) => o.status === s).length })),
          ]} />
        <Select value={category} onChange={set(setCategory)} options={[{ value: "all", label: "All categories" }, ...VOUCHER_CATEGORIES.map((c) => ({ value: c, label: c }))]} />
        <DateRangeFilter label="Date" value={range} onChange={set(setRange)} />
        {hasFilters && <Button variant="ghost" onClick={() => { setQ(""); setStatus("all"); setCategory("all"); setRange(null); setPage(1) }}>Clear filters</Button>}
        <span className="ml-auto text-caption text-muted tabular">{formatNumber(filtered.length)} orders</span>
        <Button variant="secondary" icon={Download} className="md:hidden" onClick={() => toast.success("Export started", `${orders.length} orders · CSV`)}>Export</Button>
      </FilterBar>
      <DataTable columns={columns} rows={rows} onRowClick={openOne} empty={{ icon: Gift, title: "No orders found", text: "Try changing the filters." }} />
      <div className="border-t border-line px-card py-3 empty:hidden max-md:border-0 max-md:px-0 max-md:pt-3"><Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} /></div>

      {current && (
        <ServiceOrderModal
          service="Voucher"
          order={current}
          title={`${current.brand} · ${formatMoney(current.amount)}`}
          subtitle={<VoucherCode key={current.id} o={current} />}
          details={[
            { label: "Brand", value: current.brand },
            { label: "Value", value: `${formatMoney(current.unit)}${current.qty > 1 ? ` × ${current.qty}` : ""}` },
            { label: "Sent to", value: current.recipient || "Bought for self" },
            { label: "Redeemed", value: current.code ? (current.redeemed ? "Yes" : "No") : "—" },
          ]}
          queue={open.queue}
          onNavigate={(id) => setOpen((x) => ({ ...x, id }))}
          onClose={() => setOpen(null)}
          onUpdate={updateOrder}
          onRetry={async (o) => {
            await new Promise((r) => setTimeout(r, 900)) // TODO: API - re-query partner
            const n = Number(o.id.slice(-1))
            return n % 3 === 0 ? null : n % 3 === 1
              ? { status: "Delivered", code: `RTY-${Date.now().toString(36).toUpperCase().slice(-8)}`, providerRef: `PRT-${n}${Date.now() % 10000}` }
              : { status: "Failed", failureReason: "Partner timeout" }
          }}
        />
      )}
    </>
  )
}

export default function VouchersPage() {
  const orders = useVouchersStore((s) => s.orders)
  const brands = useVouchersStore((s) => s.brands)
  const updateBrand = useVouchersStore((s) => s.updateBrand)
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") === "brands" ? "brands" : "orders"

  const today = orders.filter((o) => Date.now() - new Date(o.createdAt) < DAY)
  const delivered = orders.filter((o) => o.status === "Delivered")
  const attention = orders.filter((o) => ["Pending", "Failed"].includes(o.status))
  const commission = delivered.reduce((s, o) => s + o.commission, 0)
  const top = Object.entries(delivered.reduce((m, o) => ({ ...m, [o.brand]: (m[o.brand] || 0) + o.amount }), {})).sort((a, b) => b[1] - a[1])[0]

  return (
    <>
      <PageHeader title="Vouchers"
        actions={<Button variant="secondary" icon={Download} className="max-md:hidden" onClick={() => toast.success("Export started", `${orders.length} orders · CSV`)}>Export</Button>} />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Sold today" value={formatMoney(today.reduce((s, o) => s + o.amount, 0))} icon={ShoppingBag} tone="brand"
          meta={<><span className="font-medium text-ink">{today.length}</span> orders</>} />
        <StatCard label="Delivered" value={formatNumber(delivered.length)} icon={CheckCircle2} tone="success"
          meta={top ? <>Top brand <span className="font-medium text-ink">{top[0]}</span></> : "—"} />
        <StatCard label="Needs attention" value={formatNumber(attention.length)} icon={Hourglass} tone="warning" meta="Pending or failed, not refunded" />
        <StatCard label="Commission earned" value={formatMoney(commission)} icon={Percent} tone="info" meta="Partner discount on delivered vouchers" />
      </div>

      <Card flush>
        <Tabs value={tab} onChange={(v) => setParams(v === "orders" ? {} : { tab: v }, { replace: true })}
          items={[{ value: "orders", label: "Orders", count: orders.length }, { value: "brands", label: "Brands", count: brands.length }]} />
        {tab === "orders" ? <Orders /> : <ProvidersTable providers={brands} nameLabel="Brand" onToggle={(id, on) => updateBrand(id, { enabled: on, note: on ? undefined : "Turned off by admin" })} />}
      </Card>
    </>
  )
}
