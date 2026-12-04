import { useMemo, useState } from "react"
import { Download, Search } from "lucide-react"
import Card from "@/components/ui/Card"
import Input from "@/components/ui/Input"
import Select from "@/components/ui/Select"
import Button from "@/components/ui/Button"
import DateRangeFilter, { inDateRange } from "@/components/ui/DateRangeFilter"
import DataTable from "@/components/ui/DataTable"
import Pagination from "@/components/ui/Pagination"
import TransactionModal from "@/components/transactions/TransactionModal"
import { TXN_TYPES } from "@/data/transactions.mock"
import { TXN_COLUMNS, useUserTransactions } from "./txnColumns"
import FilterBar from "@/components/ui/FilterBar"

const PAGE_SIZE = 10

export default function TransactionsTab({ user }) {
  const all = useUserTransactions(user.id)
  const [q, setQ] = useState("")
  const [type, setType] = useState("all")
  const [status, setStatus] = useState("all")
  const [range, setRange] = useState(null)
  const [page, setPage] = useState(1)
  const [openId, setOpenId] = useState(null)
  const set = (fn) => (v) => { fn(v); setPage(1) }

  const types = [...new Set(all.map((t) => t.type))]
  const statuses = [...new Set(all.map((t) => t.status))]
  const filtered = useMemo(
    () => all.filter((t) =>
      (type === "all" || t.type === type) &&
      (status === "all" || t.status === status) &&
      inDateRange(t.date, range) &&
      `${t.id} ${t.description}`.toLowerCase().includes(q.toLowerCase())),
    [all, q, type, status, range],
  )
  const hasFilters = q || type !== "all" || status !== "all" || range

  return (
    <Card flush footer={<Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />}>
      <FilterBar>
        <Input icon={Search} placeholder="Search ID or description" value={q} onChange={(e) => set(setQ)(e.target.value)} className="w-full sm:w-72" />
        <Select value={type} onChange={set(setType)}
          options={[{ value: "all", label: "All types" }, ...types.map((t) => ({ value: t, label: TXN_TYPES[t].label, count: all.filter((x) => x.type === t).length }))]} />
        <Select value={status} onChange={set(setStatus)}
          options={[{ value: "all", label: "All status" }, ...statuses.map((s) => ({ value: s, label: s, count: all.filter((x) => x.status === s).length }))]} />
        <DateRangeFilter value={range} onChange={set(setRange)} />
        {hasFilters && <Button variant="ghost" onClick={() => { setQ(""); setType("all"); setStatus("all"); setRange(null); setPage(1) }}>Clear filters</Button>}
        <Button variant="secondary" icon={Download} className="ml-auto">Export</Button>
      </FilterBar>
      <DataTable
        columns={TXN_COLUMNS}
        rows={filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)}
        onRowClick={(r) => setOpenId(r.id)}
        empty={{ title: "No transactions", text: hasFilters ? "Try changing the filters." : "This user has no transactions yet." }}
      />
      {openId && <TransactionModal txnId={openId} onClose={() => setOpenId(null)} showUserLink={false} />}
    </Card>
  )
}
