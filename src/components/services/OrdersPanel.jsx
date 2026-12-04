import { useMemo, useState } from "react"
import { Download, Search } from "lucide-react"
import { toast } from "@/store/toast.store"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Select from "@/components/ui/Select"
import DateRangeFilter, { inDateRange } from "@/components/ui/DateRangeFilter"
import DataTable from "@/components/ui/DataTable"
import Pagination from "@/components/ui/Pagination"
import StatusBadge from "@/components/ui/StatusBadge"
import Avatar from "@/components/ui/Avatar"
import { WaitingTime } from "@/components/withdrawals/withdrawalUi"
import { formatDate, formatMoney, formatNumber } from "@/utils/format"
import ServiceOrderModal from "./ServiceOrderModal"
import FilterBar from "@/components/ui/FilterBar"

const PAGE_SIZE = 12

/**
 * Orders tab shared by Travel, Hotels and Shopping (Recharge / Vouchers use the same pieces).
 *   statuses         all statuses for the filter
 *   attention        statuses that need an admin (Pending, Failed...)
 *   categories       { label, key(o) => value, options: [] } optional 2nd filter
 *   columns          service-specific middle columns
 *   search(o)        text to search in
 *   modal(o)         { title, subtitle?, details }
 */
export default function OrdersPanel({ orders, updateOrder, statuses, attention = ["Pending", "Failed"], categories, columns, search, modal, onRetry, service, emptyIcon, dateLabel = "Date" }) {
  const [q, setQ] = useState("")
  const [status, setStatus] = useState("all")
  const [cat, setCat] = useState("all")
  const [range, setRange] = useState(null)
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(null)
  const set = (fn) => (v) => { fn(v); setPage(1) }
  const needs = (o) => attention.includes(o.status)

  const filtered = useMemo(
    () => orders
      .filter((o) =>
        (status === "all" || (status === "attention" ? needs(o) : o.status === status)) &&
        (!categories || cat === "all" || categories.key(o) === cat) &&
        inDateRange(o.createdAt, range) &&
        `${o.id} ${o.userName} ${o.providerRef || ""} ${search(o)}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [orders, status, cat, range, q],
  )
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = q || status !== "all" || cat !== "all" || range
  const openOne = (o) => setOpen({ id: o.id, queue: filtered.map((x) => x.id) })
  const current = open && orders.find((o) => o.id === open.id)
  const m = current && modal(current)

  const cols = [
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
    ...columns,
    {
      key: "s", header: "Status",
      render: (o) => (
        <span className="flex flex-col items-start gap-1">
          <StatusBadge status={o.status} />
          {o.status === "Pending" ? <WaitingTime since={o.createdAt} /> : o.failureReason ? <span className="max-w-44 truncate text-caption text-danger-text">{o.failureReason}</span> : <span className="text-caption text-muted">{formatDate(o.createdAt)}</span>}
        </span>
      ),
    },
    { key: "amt", header: "Amount", align: "right", render: (o) => <span className="text-body-strong tabular">{formatMoney(o.amount)}</span> },
    {
      key: "a", header: "", align: "right",
      render: (o) => <Button variant={needs(o) ? "primary" : "secondary"} size="sm" onClick={(e) => { e.stopPropagation(); openOne(o) }}>{needs(o) ? "Resolve" : "View"}</Button>,
    },
  ]

  return (
    <>
      <FilterBar>
        <Input icon={Search} placeholder="Search order, user or reference" value={q} onChange={(e) => set(setQ)(e.target.value)} className="w-full sm:w-64" />
        <Select value={status} onChange={set(setStatus)}
          options={[
            { value: "all", label: "All status", count: orders.length },
            { value: "attention", label: "Needs attention", count: orders.filter(needs).length },
            ...statuses.map((s) => ({ value: s, label: s, count: orders.filter((o) => o.status === s).length })),
          ]} />
        {categories && <Select value={cat} onChange={set(setCat)} options={[{ value: "all", label: categories.label }, ...categories.options.map((c) => ({ value: c, label: c }))]} />}
        <DateRangeFilter label={dateLabel} value={range} onChange={set(setRange)} />
        {hasFilters && <Button variant="ghost" onClick={() => { setQ(""); setStatus("all"); setCat("all"); setRange(null); setPage(1) }}>Clear filters</Button>}
        <span className="ml-auto text-caption text-muted tabular">{formatNumber(filtered.length)} orders</span>
        <Button variant="secondary" icon={Download} className="md:hidden" onClick={() => toast.success("Export started", `${filtered.length} orders · CSV`)}>Export</Button>
      </FilterBar>
      <DataTable columns={cols} rows={rows} onRowClick={openOne} empty={{ icon: emptyIcon, title: "No orders found", text: "Try changing the filters." }} />
      <div className="border-t border-line px-card py-3 empty:hidden max-md:border-0 max-md:px-0 max-md:pt-3"><Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} /></div>

      {current && (
        <ServiceOrderModal
          service={service}
          order={current}
          title={m.title}
          subtitle={m.subtitle}
          details={m.details}
          queue={open.queue}
          onNavigate={(id) => setOpen((x) => ({ ...x, id }))}
          onClose={() => setOpen(null)}
          onUpdate={updateOrder}
          onRetry={onRetry}
        />
      )}
    </>
  )
}
