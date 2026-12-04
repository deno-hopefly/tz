import { useMemo, useState } from "react"
import { CheckCircle2, Clock, Download, FileSearch, Hourglass, Search, XCircle } from "lucide-react"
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
import { MatchScore } from "@/components/kyc/KycDetails"
import { useUsersStore } from "@/store/users.store"
import { getUserDetail } from "@/data/userDetail.mock"
import { formatDate } from "@/utils/format"
import { cn } from "@/utils/cn"
import KycReviewModal from "./KycReviewModal"
import FilterBar from "@/components/ui/FilterBar"

const PAGE_SIZE = 10
const STATUSES = ["Pending", "Resubmit", "Approved", "Rejected"]

// "Waiting 5h" - turns orange after 24h, red after 48h (SLA)
function Waiting({ since }) {
  const h = Math.max(0, Math.round((Date.now() - new Date(since).getTime()) / 3600000))
  const tone = h >= 48 ? "text-danger-text" : h >= 24 ? "text-warning-text" : "text-secondary"
  return <span className={cn("text-body tabular", tone)}>{h < 24 ? `${h}h` : `${Math.floor(h / 24)}d ${h % 24}h`}</span>
}

export default function KycQueuePage() {
  const users = useUsersStore((s) => s.users)
  const [status, setStatus] = useState("Pending")
  const [docType, setDocType] = useState("all")
  const [country, setCountry] = useState("all")
  const [q, setQ] = useState("")
  const [range, setRange] = useState(null)
  const [page, setPage] = useState(1)
  const [review, setReview] = useState(null) // { id, queueIds }
  const set = (fn) => (v) => { fn(v); setPage(1) }

  // every user who submitted KYC, with document info
  const all = useMemo(
    () => users.filter((u) => u.kyc !== "Not started").map((u) => ({ ...u, kycInfo: getUserDetail(u).kyc })),
    [users],
  )
  const countOf = (s) => all.filter((u) => u.kyc === s).length
  const docTypes = [...new Set(all.map((u) => u.kycInfo.docType))]
  const countries = [...new Set(all.map((u) => u.country))]

  const filtered = useMemo(
    () =>
      all
        .filter((u) =>
          (status === "all" || u.kyc === status) &&
          (docType === "all" || u.kycInfo.docType === docType) &&
          (country === "all" || u.country === country) &&
          inDateRange(u.kycSubmitted, range) &&
          `${u.name} ${u.email} ${u.id}`.toLowerCase().includes(q.toLowerCase()))
        // oldest first = fair queue (FIFO)
        .sort((a, b) => new Date(a.kycSubmitted) - new Date(b.kycSubmitted)),
    [all, status, docType, country, range, q],
  )
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = q || status !== "Pending" || docType !== "all" || country !== "all" || range
  const reset = () => { setQ(""); setStatus("Pending"); setDocType("all"); setCountry("all"); setRange(null); setPage(1) }

  // The review modal keeps the queue as it was when opened, so items don't jump after a decision.
  const openReview = (u, list = filtered) => setReview({ id: u.id, queueIds: list.map((x) => x.id) })
  const reviewUser = review && users.find((u) => u.id === review.id)
  const reviewQueue = review ? review.queueIds.map((id) => users.find((u) => u.id === id)) : []

  const pending = all.filter((u) => u.kyc === "Pending")
  const overdue = pending.filter((u) => Date.now() - new Date(u.kycSubmitted).getTime() > 48 * 3600000).length
  const pendingQueue = [...pending].sort((a, b) => new Date(a.kycSubmitted) - new Date(b.kycSubmitted))
  const firstPending = pendingQueue[0]

  const columns = [
    {
      key: "name", header: "User",
      render: (r) => (
        <span className="flex items-center gap-3">
          <Avatar name={r.name} />
          <span className="min-w-0">
            <span className="block text-body-strong">{r.name}</span>
            <span className="block text-caption text-muted">{r.id} · {r.country}</span>
          </span>
        </span>
      ),
    },
    { key: "doc", header: "Document", render: (r) => <span className="text-secondary">{r.kycInfo.docType}</span> },
    { key: "match", header: "Face match", render: (r) => <MatchScore value={r.kycInfo.matchScore} /> },
    { key: "submitted", header: "Submitted", render: (r) => <span className="text-secondary">{formatDate(r.kycSubmitted)}</span> },
    { key: "waiting", header: "Waiting", render: (r) => (r.kyc === "Pending" || r.kyc === "Resubmit" ? <Waiting since={r.kycSubmitted} /> : <span className="text-muted">—</span>) },
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.kyc} /> },
    {
      key: "action", header: "", align: "right",
      render: (r) => (
        <Button variant={r.kyc === "Pending" ? "primary" : "secondary"} size="sm" onClick={(e) => { e.stopPropagation(); openReview(r) }}>
          {r.kyc === "Pending" ? "Review" : "View"}
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="KYC Verification"
        subtitle="Review user identity documents"
        actions={
          <>
            <Button variant="secondary" icon={Download} className="max-md:hidden">Export</Button>
            <Button icon={FileSearch} disabled={!firstPending} onClick={() => openReview(firstPending, pendingQueue)}>Start reviewing</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Pending review" value={pending.length} icon={Hourglass} tone="warning"
          meta={overdue ? <><span className="font-medium text-danger-text">{overdue}</span> waiting more than 48h</> : "All within 48h SLA"} />
        <StatCard label="Approved" value={countOf("Approved")} icon={CheckCircle2} tone="success" meta="Verified users" />
        <StatCard label="Rejected" value={countOf("Rejected")} icon={XCircle} tone="danger"
          meta={<><span className="font-medium text-ink">{countOf("Resubmit")}</span> asked to resubmit</>} />
        <StatCard label="Avg. review time" value="3h 20m" icon={Clock} tone="info" meta="Last 7 days · target under 24h" />
      </div>

      <Card flush footer={<Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />}>
        <FilterBar>
          <Input icon={Search} placeholder="Search name, email or user ID" value={q} onChange={(e) => set(setQ)(e.target.value)} className="w-full sm:w-72" />
          <Select value={status} onChange={set(setStatus)}
            options={[{ value: "all", label: "All status", count: all.length }, ...STATUSES.map((s) => ({ value: s, label: s, count: countOf(s) }))]} />
          <Select value={docType} onChange={set(setDocType)}
            options={[{ value: "all", label: "All documents" }, ...docTypes.map((d) => ({ value: d, label: d }))]} />
          <Select value={country} onChange={set(setCountry)}
            options={[{ value: "all", label: "All countries" }, ...countries.map((c) => ({ value: c, label: c }))]} />
          <DateRangeFilter label="Submitted" value={range} onChange={set(setRange)} />
          {hasFilters && <Button variant="ghost" onClick={reset}>Clear filters</Button>}
          <span className="ml-auto text-caption text-muted tabular">{filtered.length} results</span>
          <Button variant="secondary" icon={Download} className="md:hidden">Export</Button>
        </FilterBar>

        <DataTable
          columns={columns}
          rows={rows}
          onRowClick={openReview}
          empty={{ icon: CheckCircle2, title: status === "Pending" ? "Queue is clear" : "No KYC requests found", text: status === "Pending" ? "No KYC is waiting for review. Nice work!" : "Try changing the filters." }}
        />
      </Card>

      {reviewUser && (
        <KycReviewModal
          key={reviewUser.id}
          user={reviewUser}
          queue={reviewQueue}
          onNavigate={(u) => setReview((r) => ({ ...r, id: u.id }))}
          onClose={() => setReview(null)}
        />
      )}
    </>
  )
}
