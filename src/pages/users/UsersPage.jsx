import { useMemo, useState } from "react"
import { Ban, Download, ExternalLink, Eye, MoreHorizontal, Search, ShieldAlert, Snowflake, Sun, UserCheck, UserPlus, Users } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import StatCard from "@/components/ui/StatCard"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Select from "@/components/ui/Select"
import DateRangeFilter, { inDateRange } from "@/components/ui/DateRangeFilter"
import DropdownMenu from "@/components/ui/DropdownMenu"
import DataTable from "@/components/ui/DataTable"
import Pagination from "@/components/ui/Pagination"
import StatusBadge from "@/components/ui/StatusBadge"
import Avatar from "@/components/ui/Avatar"
import UserViewModal from "@/components/users/UserViewModal"
import UserActionModal, { actionsFor } from "@/components/users/UserActionModal"
import { useUsersStore } from "@/store/users.store"
import { useNavigate } from "react-router-dom"
import { formatDate, formatMoney, formatNumber } from "@/utils/format"
import FilterBar from "@/components/ui/FilterBar"

const PAGE_SIZE = 10

const KYC_OPTIONS = [
  { value: "all", label: "All KYC" },
  ...["Approved", "Pending", "Resubmit", "Rejected", "Not started"].map((v) => ({ value: v, label: v })),
]



export default function UsersPage() {
  const [tab, setTab] = useState("all")
  const [q, setQ] = useState("")
  const [kyc, setKyc] = useState("all")
  const [joined, setJoined] = useState(null)
  const [page, setPage] = useState(1)
  const { users, setStatus } = useUsersStore() // shared with the profile page (mock until API)
  const navigate = useNavigate()
  const [viewingId, setViewingId] = useState(null)
  const [pending, setPending] = useState(null) // { action, user }

  const viewing = users.find((u) => u.id === viewingId) || null
  const setViewing = (u) => setViewingId(u?.id ?? null)
  const openAction = (action, user) => setPending({ action, user })
  const applyStatus = (user, status) => setStatus(user.id, status)
  const openProfile = (u) => navigate(`/users/${u.id}`)
  const count = (fn) => users.filter(fn).length

  const rowMenu = (r) => {
    const acts = actionsFor(r.status)
    return [
      { label: "Quick view", icon: Eye, onClick: () => setViewing(r) },
      { label: "Open full profile", icon: ExternalLink, onClick: () => openProfile(r) },
      { divider: true },
      acts.freeze === "freeze" && { label: "Freeze wallet", icon: Snowflake, onClick: () => openAction("freeze", r) },
      acts.freeze === "unfreeze" && { label: "Unfreeze wallet", icon: Sun, onClick: () => openAction("unfreeze", r) },
      { divider: true },
      acts.block === "block"
        ? { label: "Block user", icon: Ban, danger: true, onClick: () => openAction("block", r) }
        : { label: "Unblock user", icon: UserCheck, onClick: () => openAction("unblock", r) },
    ].filter(Boolean)
  }

  const set = (setter) => (v) => { setter(v); setPage(1) }

  const filtered = useMemo(
    () =>
      users.filter(
        (u) =>
          (tab === "all" || u.status.toLowerCase() === tab) &&
          (kyc === "all" || u.kyc === kyc) &&
          inDateRange(u.joined, joined) &&
          `${u.name} ${u.email} ${u.id}`.toLowerCase().includes(q.toLowerCase()),
      ),
    [users, tab, q, kyc, joined],
  )
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = q || tab !== "all" || kyc !== "all" || joined
  const reset = () => { setQ(""); setTab("all"); setKyc("all"); setJoined(null); setPage(1) }

  const STATUS_OPTIONS = [
    { value: "all", label: "All status", count: users.length },
    { value: "active", label: "Active", count: count((u) => u.status === "Active") },
    { value: "frozen", label: "Frozen", count: count((u) => u.status === "Frozen") },
    { value: "blocked", label: "Blocked", count: count((u) => u.status === "Blocked") },
  ]

  const columns = [
    {
      key: "name", header: "User",
      render: (r) => (
        <span className="flex items-center gap-3">
          <Avatar name={r.name} />
          <span className="min-w-0">
            <span className="block text-body-strong">{r.name}</span>
            <span className="block text-caption text-muted">{r.email}</span>
          </span>
        </span>
      ),
    },
    { key: "id", header: "User ID", render: (r) => <span className="font-mono text-caption text-secondary">{r.id}</span> },
    { key: "country", header: "Country", render: (r) => <span className="text-secondary">{r.country}</span> },
    { key: "kyc", header: "KYC", render: (r) => <StatusBadge status={r.kyc} /> },
    { key: "status", header: "Account", render: (r) => <StatusBadge status={r.status} /> },
    { key: "balance", header: "Balance", align: "right", render: (r) => <span className="text-body-strong">{formatMoney(r.balance)}</span> },
    { key: "joined", header: "Joined", render: (r) => <span className="text-secondary">{formatDate(r.joined)}</span> },
    {
      key: "actions", header: "", width: 56,
      render: (r) => (
        <DropdownMenu
          width="w-48"
          trigger={({ toggle }) => (
            <Button variant="ghost" size="sm" className="px-2" onClick={(e) => { e.stopPropagation(); toggle() }}>
              <MoreHorizontal className="size-4" />
            </Button>
          )}
          items={rowMenu(r)}
        />
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="Manage accounts, KYC and balances"
        actions={
          <>
            <Button variant="secondary" icon={Download} className="max-md:hidden">Export</Button>
            <Button icon={UserPlus}>Add user</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Total users" value={formatNumber(users.length)} icon={Users} tone="info"
          meta={<><span className="font-medium text-ink">+6</span> joined in the last 10 days</>} />
        <StatCard label="Active accounts" value={formatNumber(STATUS_OPTIONS[1].count)} icon={UserCheck} tone="success"
          meta={<><span className="font-medium text-ink">{Math.round((STATUS_OPTIONS[1].count / users.length) * 100)}%</span> of all users</>} />
        <StatCard label="KYC pending" value={count((u) => u.kyc === "Pending")} icon={ShieldAlert} tone="warning"
          meta="Waiting for compliance review" />
        <StatCard label="Frozen / Blocked" value={STATUS_OPTIONS[2].count + STATUS_OPTIONS[3].count} icon={Ban} tone="danger"
          meta="Restricted from transactions" />
      </div>

      <Card flush footer={<Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />}>
        <FilterBar>
          <Input
            icon={Search}
            placeholder="Search name, email or user ID"
            value={q}
            onChange={(e) => set(setQ)(e.target.value)}
            className="w-full sm:w-80"
          />
          <Select value={tab} onChange={set(setTab)} options={STATUS_OPTIONS} />
          <Select value={kyc} onChange={set(setKyc)} options={KYC_OPTIONS} />
          <DateRangeFilter label="Joined date" value={joined} onChange={set(setJoined)} />
          {hasFilters && <Button variant="ghost" onClick={reset}>Clear filters</Button>}
          <span className="ml-auto text-caption text-muted tabular">{filtered.length} results</span>
          {/* mobile: Export moves here as an icon button next to the filter button */}
          <Button variant="secondary" icon={Download} className="md:hidden">Export</Button>
        </FilterBar>

        <DataTable
          columns={columns}
          rows={rows}
          onRowClick={setViewing}
          empty={{ title: "No users found", text: "Try another search or clear the filters.", action: hasFilters && <Button variant="secondary" size="sm" onClick={reset}>Clear filters</Button> }}
        />
      </Card>

      <UserViewModal
        user={viewing}
        onClose={() => setViewing(null)}
        onAction={(action) => openAction(action, viewing)}
        onOpenProfile={() => openProfile(viewing)}
      />
      <UserActionModal
        action={pending?.action}
        user={pending?.user}
        onClose={() => setPending(null)}
        onDone={applyStatus}
      />
    </>
  )
}
