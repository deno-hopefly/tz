import { useMemo, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { AlertTriangle, CheckCircle2, CreditCard, Download, Search, ShoppingBag, Wallet } from "lucide-react"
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
import CardFace from "@/components/cards/CardFace"
import CardIssueModal from "@/components/cards/CardIssueModal"
import { LimitBar, PriorityBadge } from "@/components/cards/cardUi"
import { CARD_DESIGNS, ISSUE_CATEGORIES } from "@/data/cards.mock"
import { useCardsStore } from "@/store/cards.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney, formatNumber } from "@/utils/format"
import FilterBar from "@/components/ui/FilterBar"

const PAGE_SIZE = 10
const STATUSES = ["Active", "Frozen", "Locked", "Pending activation", "Terminated"]
const PRIO = { High: 0, Medium: 1, Low: 2 }

const UserCell = ({ name, sub }) => (
  <span className="flex items-center gap-3">
    <Avatar name={name} />
    <span className="min-w-0">
      <span className="block text-body-strong">{name}</span>
      <span className="block font-mono text-caption text-muted">{sub}</span>
    </span>
  </span>
)

function CardsTable() {
  const navigate = useNavigate()
  const cards = useCardsStore((s) => s.cards)
  const [q, setQ] = useState("")
  const [status, setStatus] = useState("all")
  const [design, setDesign] = useState("all")
  const [type, setType] = useState("all")
  const [range, setRange] = useState(null)
  const [page, setPage] = useState(1)
  const set = (fn) => (v) => { fn(v); setPage(1) }

  const filtered = useMemo(
    () => cards.filter((c) =>
      (status === "all" || c.status === status) &&
      (design === "all" || c.design === design) &&
      (type === "all" || c.type === type) &&
      inDateRange(c.issuedAt, range) &&
      `${c.id} ${c.userName} ${c.userId} ${c.last4} ${c.name}`.toLowerCase().includes(q.toLowerCase())),
    [cards, status, design, type, range, q],
  )
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = q || status !== "all" || design !== "all" || type !== "all" || range
  const reset = () => { setQ(""); setStatus("all"); setDesign("all"); setType("all"); setRange(null); setPage(1) }

  const columns = [
    {
      key: "card", header: "Card",
      // mobile card: name, then last 4 + owner (design / network are in the details sheet)
      mobileRender: (r) => (
        <span className="flex items-center gap-3">
          <CardFace card={r} size="sm" />
          <span className="min-w-0">
            <span className="block">{r.name}</span>
            <span data-keep className="block truncate text-caption text-muted">•••• {r.last4} · {r.userName}</span>
          </span>
        </span>
      ),
      render: (r) => (
        <span className="flex items-center gap-3">
          <CardFace card={r} size="sm" />
          <span className="min-w-0">
            <span className="block text-body-strong">{r.name} •••• {r.last4}</span>
            <span className="block text-caption text-muted">{r.design} · {r.type} · {r.network}</span>
          </span>
        </span>
      ),
    },
    { key: "user", header: "User", render: (r) => <UserCell name={r.userName} sub={r.userId} /> },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "limit", header: "Monthly limit", render: (r) => <LimitBar compact spent={r.limits.monthly.spent} limit={r.limits.monthly.limit} /> },
    { key: "used", header: "Last used", render: (r) => <span className="text-secondary">{r.lastUsed ? formatDate(r.lastUsed) : "—"}</span> },
    { key: "balance", header: "Balance", align: "right", render: (r) => <span className="text-body-strong tabular">{formatMoney(r.balance)}</span> },
    {
      key: "action", header: "", align: "right",
      render: (r) => <Button variant="secondary" size="sm" onClick={(e) => { e.stopPropagation(); navigate(`/cards/${r.id}`) }}>View</Button>,
    },
  ]

  return (
    <>
      <FilterBar>
        <Input icon={Search} placeholder="Search card, last 4 or user" value={q} onChange={(e) => set(setQ)(e.target.value)} className="w-full sm:w-64" />
        <Select value={status} onChange={set(setStatus)}
          options={[{ value: "all", label: "All status", count: cards.length }, ...STATUSES.map((s) => ({ value: s, label: s, count: cards.filter((c) => c.status === s).length }))]} />
        <Select value={design} onChange={set(setDesign)} options={[{ value: "all", label: "All designs" }, ...CARD_DESIGNS.map((d) => ({ value: d, label: d }))]} />
        <Select value={type} onChange={set(setType)} options={[{ value: "all", label: "All types" }, { value: "Virtual", label: "Virtual" }, { value: "Physical", label: "Physical" }]} />
        <DateRangeFilter label="Issued" value={range} onChange={set(setRange)} />
        {hasFilters && <Button variant="ghost" onClick={reset}>Clear filters</Button>}
        <span className="ml-auto text-caption text-muted tabular">{formatNumber(filtered.length)} results</span>
        <Button variant="secondary" icon={Download} className="md:hidden" onClick={() => toast.success("Export started", `${cards.length} cards · CSV`)}>Export</Button>
      </FilterBar>
      <DataTable columns={columns} rows={rows} onRowClick={(r) => navigate(`/cards/${r.id}`)}
        empty={{ icon: CreditCard, title: "No cards found", text: "Try changing the filters." }} />
      <div className="border-t border-line px-card py-3 empty:hidden max-md:border-0 max-md:px-0 max-md:pt-3"><Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} /></div>
    </>
  )
}

function IssuesTable() {
  const issues = useCardsStore((s) => s.issues)
  const cards = useCardsStore((s) => s.cards)
  const [q, setQ] = useState("")
  const [status, setStatus] = useState("open")
  const [category, setCategory] = useState("all")
  const [priority, setPriority] = useState("all")
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(null)
  const set = (fn) => (v) => { fn(v); setPage(1) }

  const filtered = useMemo(
    () => issues
      .filter((x) =>
        (status === "all" || (status === "open" ? x.status !== "Resolved" : x.status === status)) &&
        (category === "all" || x.category === category) &&
        (priority === "all" || x.priority === priority) &&
        `${x.id} ${x.userName} ${x.cardId} ${x.subject}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => PRIO[a.priority] - PRIO[b.priority] || new Date(a.createdAt) - new Date(b.createdAt)),
    [issues, status, category, priority, q],
  )
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = q || status !== "open" || category !== "all" || priority !== "all"
  const reset = () => { setQ(""); setStatus("open"); setCategory("all"); setPriority("all"); setPage(1) }
  const openOne = (x) => setOpen({ id: x.id, queue: filtered.map((i) => i.id) })

  const columns = [
    {
      key: "issue", header: "Issue",
      mobileRender: (r) => (<span className="min-w-0"><span className="block">{r.category}</span><span data-keep className="block truncate text-caption text-muted">{r.userName} · {r.id}</span></span>),
      render: (r) => (
        <span className="min-w-0">
          <span className="block text-body-strong">{r.category}</span>
          <span className="block max-w-64 truncate text-caption text-muted">{r.id} · {r.subject}</span>
        </span>
      ),
    },
    { key: "user", header: "User", render: (r) => <UserCell name={r.userName} sub={r.userId} /> },
    {
      key: "card", header: "Card",
      render: (r) => {
        const c = cards.find((x) => x.id === r.cardId)
        return c ? <span className="flex items-center gap-2"><CardFace card={c} size="sm" /><span className="text-secondary">•••• {c.last4}</span></span> : r.cardId
      },
    },
    { key: "priority", header: "Priority", render: (r) => <PriorityBadge priority={r.priority} /> },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { key: "created", header: "Reported", render: (r) => <span className="text-secondary">{formatDate(r.createdAt)}</span> },
    {
      key: "action", header: "", align: "right",
      render: (r) => (
        <Button variant={r.status === "Resolved" ? "secondary" : "primary"} size="sm" onClick={(e) => { e.stopPropagation(); openOne(r) }}>
          {r.status === "Resolved" ? "View" : "Review"}
        </Button>
      ),
    },
  ]

  return (
    <>
      <FilterBar>
        <Input icon={Search} placeholder="Search ID, user or subject" value={q} onChange={(e) => set(setQ)(e.target.value)} className="w-full sm:w-64" />
        <Select value={status} onChange={set(setStatus)}
          options={[
            { value: "open", label: "Not resolved", count: issues.filter((x) => x.status !== "Resolved").length },
            { value: "all", label: "All status", count: issues.length },
            ...["Open", "In review", "Resolved"].map((s) => ({ value: s, label: s, count: issues.filter((x) => x.status === s).length })),
          ]} />
        <Select value={category} onChange={set(setCategory)} options={[{ value: "all", label: "All categories" }, ...ISSUE_CATEGORIES.map((c) => ({ value: c, label: c }))]} />
        <Select value={priority} onChange={set(setPriority)} options={[{ value: "all", label: "All priority" }, ...["High", "Medium", "Low"].map((p) => ({ value: p, label: p }))]} />
        {hasFilters && <Button variant="ghost" onClick={reset}>Clear filters</Button>}
        <span className="ml-auto text-caption text-muted tabular">{formatNumber(filtered.length)} results</span>
        <Button variant="secondary" icon={Download} className="md:hidden" onClick={() => toast.success("Export started", `${cards.length} cards · CSV`)}>Export</Button>
      </FilterBar>
      <DataTable columns={columns} rows={rows} onRowClick={openOne}
        empty={{ icon: CheckCircle2, title: status === "open" ? "All caught up" : "No issues found", text: status === "open" ? "No card issue is waiting." : "Try changing the filters." }} />
      <div className="border-t border-line px-card py-3 empty:hidden max-md:border-0 max-md:px-0 max-md:pt-3"><Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} /></div>
      {open && <CardIssueModal id={open.id} queue={open.queue} onNavigate={(id) => setOpen((o) => ({ ...o, id }))} onClose={() => setOpen(null)} />}
    </>
  )
}

export default function CardsPage() {
  const cards = useCardsStore((s) => s.cards)
  const issues = useCardsStore((s) => s.issues)
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") === "issues" ? "issues" : "cards"

  const active = cards.filter((c) => c.status === "Active")
  const live = cards.filter((c) => c.status !== "Terminated")
  const openIssues = issues.filter((x) => x.status !== "Resolved")
  const high = openIssues.filter((x) => x.priority === "High").length
  const spend = cards.reduce((s, c) => s + c.limits.monthly.spent, 0)

  return (
    <>
      <PageHeader
        title="Virtual cards"
        subtitle="Issued cards, limits and reported issues"
        actions={<Button variant="secondary" icon={Download} className="max-md:hidden" onClick={() => toast.success("Export started", `${cards.length} cards · CSV`)}>Export</Button>}
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Active cards" value={formatNumber(active.length)} icon={CreditCard} tone="brand"
          meta={<><span className="font-medium text-ink">{cards.filter((c) => c.status === "Frozen").length}</span> frozen · <span className="font-medium text-ink">{cards.filter((c) => c.status === "Pending activation").length}</span> pending</>} />
        <StatCard label="Balance on cards" value={formatMoney(live.reduce((s, c) => s + c.balance, 0))} icon={Wallet} tone="success"
          meta={`Across ${live.length} cards`} />
        <StatCard label="Spend this month" value={formatMoney(spend)} icon={ShoppingBag} tone="info"
          meta="Card payments, all users" />
        <StatCard label="Open issue reports" value={formatNumber(openIssues.length)} icon={AlertTriangle} tone="warning"
          meta={<><span className="font-medium text-ink">{high}</span> high priority</>} />
      </div>

      <Card flush>
        <Tabs
          value={tab}
          onChange={(v) => setParams(v === "cards" ? {} : { tab: v }, { replace: true })}
          items={[{ value: "cards", label: "Cards", count: cards.length }, { value: "issues", label: "Issue reports", count: openIssues.length }]}
        />
        {tab === "cards" ? <CardsTable /> : <IssuesTable />}
      </Card>
    </>
  )
}
