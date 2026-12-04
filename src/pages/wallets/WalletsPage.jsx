import { useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { AlertTriangle, ArrowDownUp, Download, Flame, Landmark, Lock, Search, Snowflake, Vault, Wallet } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import StatCard from "@/components/ui/StatCard"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Select from "@/components/ui/Select"
import Tabs from "@/components/ui/Tabs"
import DataTable from "@/components/ui/DataTable"
import Pagination from "@/components/ui/Pagination"
import StatusBadge from "@/components/ui/StatusBadge"
import Avatar from "@/components/ui/Avatar"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { CopyButton } from "@/components/ui/DetailList"
import WalletModal from "@/components/wallets/WalletModal"
import { CURRENCIES, toUsd } from "@/data/wallets.mock"
import { useWalletsStore } from "@/store/wallets.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney, formatNumber } from "@/utils/format"
import { cn } from "@/utils/cn"
import FilterBar from "@/components/ui/FilterBar"

const PAGE_SIZE = 12
const KIND_ICON = { Hot: Flame, Cold: Lock, Bank: Landmark, Revenue: Vault }

function UserWallets() {
  const wallets = useWalletsStore((s) => s.wallets)
  const [q, setQ] = useState("")
  const [cur, setCur] = useState("all")
  const [status, setStatus] = useState("all")
  const [sort, setSort] = useState("balance")
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState(null)
  const set = (fn) => (v) => { fn(v); setPage(1) }

  const filtered = useMemo(
    () => wallets
      .filter((w) => (cur === "all" || w.currency === cur) && (status === "all" || w.status === status) && `${w.id} ${w.userName} ${w.userId}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => sort === "balance" ? toUsd(b.balance, b.currency) - toUsd(a.balance, a.currency) : new Date(b.lastActivity) - new Date(a.lastActivity)),
    [wallets, cur, status, sort, q],
  )
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = q || cur !== "all" || status !== "all"

  const columns = [
    {
      key: "user", header: "User",
      render: (w) => (
        <span className="flex items-center gap-3">
          <Avatar name={w.userName} />
          <span className="min-w-0">
            <span className="block text-body-strong">{w.userName}</span>
            <span className="block font-mono text-caption text-muted">{w.id}</span>
          </span>
        </span>
      ),
    },
    { key: "cur", header: "Currency", render: (w) => <span className="flex flex-col"><span className="text-body-strong">{w.currency}</span><span className="text-caption text-muted">{CURRENCIES[w.currency].name}</span></span> },
    { key: "status", header: "Status", render: (w) => <StatusBadge status={w.status} /> },
    { key: "act", header: "Last activity", render: (w) => <span className="text-secondary">{formatDate(w.lastActivity)}</span> },
    { key: "hold", header: "On hold", align: "right", render: (w) => w.onHold ? <span className="text-warning-text tabular">{formatMoney(w.onHold, w.currency)}</span> : <span className="text-muted">—</span> },
    {
      key: "bal", header: "Balance", align: "right",
      render: (w) => (
        <span className="flex flex-col items-end">
          <span className="text-body-strong tabular">{formatMoney(w.balance, w.currency)}</span>
          {w.currency !== "USD" && <span className="text-caption text-muted tabular">≈ {formatMoney(toUsd(w.balance, w.currency))}</span>}
        </span>
      ),
    },
    { key: "a", header: "", align: "right", render: (w) => <Button variant="secondary" size="sm" onClick={(e) => { e.stopPropagation(); setOpen(w.id) }}>View</Button> },
  ]

  return (
    <>
      <FilterBar>
        <Input icon={Search} placeholder="Search user or wallet ID" value={q} onChange={(e) => set(setQ)(e.target.value)} className="w-full sm:w-64" />
        <Select value={cur} onChange={set(setCur)}
          options={[{ value: "all", label: "All currencies" }, ...Object.keys(CURRENCIES).map((c) => ({ value: c, label: c, count: wallets.filter((w) => w.currency === c).length }))]} />
        <Select value={status} onChange={set(setStatus)}
          options={[{ value: "all", label: "All status" }, ...["Active", "Frozen"].map((s) => ({ value: s, label: s, count: wallets.filter((w) => w.status === s).length }))]} />
        <Select value={sort} onChange={setSort} options={[{ value: "balance", label: "Highest balance" }, { value: "recent", label: "Recent activity" }]} />
        {hasFilters && <Button variant="ghost" onClick={() => { setQ(""); setCur("all"); setStatus("all"); setPage(1) }}>Clear filters</Button>}
        <span className="ml-auto text-caption text-muted tabular">{formatNumber(filtered.length)} wallets</span>
        <Button variant="secondary" icon={Download} className="md:hidden" onClick={() => toast.success("Export started", `${wallets.length} wallets · CSV`)}>Export</Button>
      </FilterBar>
      <DataTable columns={columns} rows={rows} onRowClick={(w) => setOpen(w.id)} empty={{ icon: Wallet, title: "No wallets found", text: "Try changing the filters." }} />
      <div className="border-t border-line px-card py-3 empty:hidden max-md:border-0 max-md:px-0 max-md:pt-3"><Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} /></div>
      {open && <WalletModal id={open} onClose={() => setOpen(null)} />}
    </>
  )
}

// long address -> first 8 … last 6, the copy button still copies the whole thing
const shortAddr = (a) => (a && a.length > 18 && !a.includes(" ") ? `${a.slice(0, 8)}…${a.slice(-6)}` : a)

function PlatformWallets() {
  const platform = useWalletsStore((s) => s.platform)
  const updatePlatform = useWalletsStore((s) => s.updatePlatform)
  const [topUp, setTopUp] = useState(null)
  const cold = platform.find((p) => p.kind === "Cold")

  return (
    <div className="dt-mobile grid gap-3 max-md:pt-3 max-md:px-0 sm:gap-section p-card md:grid-cols-2 xl:grid-cols-3">
      {platform.map((p) => {
        const Icon = KIND_ICON[p.kind]
        const low = p.min > 0 && p.balance < p.min
        const pct = p.max ? Math.min(100, (p.balance / p.max) * 100) : null
        return (
          <div key={p.id} className={"flex flex-col gap-4 rounded-card border border-line-strong bg-surface p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-card"}>
            <div className="flex items-start gap-3">
              <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-sm", low ? "bg-danger-bg text-danger-text" : "bg-subtle text-secondary")}><Icon className="size-5" strokeWidth={1.75} /></span>
              <div className="min-w-0 flex-1">
                <p className="text-body-strong">{p.name}</p>
                <p className="text-caption text-muted">{p.kind} wallet</p>
              </div>
              {low && <StatusBadge status="Low balance" tone="danger" />}
            </div>
            <div>
              <p className="text-h2 tabular">{formatMoney(p.balance, p.currency)}</p>
              {p.min > 0 && <p className="text-caption text-muted">Alert below {formatMoney(p.min, p.currency)}</p>}
            </div>
            {pct !== null && (
              <div className="h-1.5 overflow-hidden rounded-pill bg-subtle">
                <div className={cn("h-full rounded-pill", low ? "bg-danger" : "bg-success")} style={{ width: `${pct}%` }} />
              </div>
            )}
            <div className="mt-auto flex items-center gap-2 border-t border-line pt-3">
              <span className="min-w-0 truncate font-mono text-caption text-muted" title={p.address}>{shortAddr(p.address)}</span>
              {p.kind === "Hot" && <CopyButton value={p.address} />}
              <span className="flex-1" />
              {p.kind === "Hot" && <Button variant={low ? "primary" : "secondary"} size="sm" icon={ArrowDownUp} onClick={() => setTopUp(p)}>Top up</Button>}
            </div>
          </div>
        )
      })}

      <ConfirmModal
        open={!!topUp}
        onClose={() => setTopUp(null)}
        tone="success"
        icon={ArrowDownUp}
        title="Top up from cold storage?"
        description={topUp && `Moves ${formatMoney(topUp.max - topUp.balance, topUp.currency)} from cold storage to ${topUp.name}, filling it to ${formatMoney(topUp.max, topUp.currency)}.`}
        impact={["Needs 3 of 5 multi-sig signers to approve", "Usually done within 1 hour"]}
        reasons={[{ value: "Below threshold", label: "Hot wallet below threshold" }, { value: "Expected high volume", label: "Expected high withdrawal volume" }]}
        confirmLabel="Request transfer"
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 500)) // TODO: API (custody provider)
          const amt = topUp.max - topUp.balance
          updatePlatform(topUp.id, (x) => ({ balance: x.max }))
          updatePlatform(cold.id, (x) => ({ balance: x.balance - amt }))
          toast.success("Transfer requested", `${formatMoney(amt, topUp.currency)} → ${topUp.name}`)
        }}
      />
    </div>
  )
}

export default function WalletsPage() {
  const wallets = useWalletsStore((s) => s.wallets)
  const platform = useWalletsStore((s) => s.platform)
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") === "platform" ? "platform" : "users"

  const userFunds = wallets.reduce((s, w) => s + toUsd(w.balance, w.currency), 0)
  const hot = platform.filter((p) => p.kind === "Hot")
  const lowHot = hot.filter((p) => p.balance < p.min)
  const reserves = platform.filter((p) => p.kind !== "Revenue").reduce((s, p) => s + toUsd(p.balance, p.currency), 0)
  const frozen = wallets.filter((w) => w.status === "Frozen")
  const coverage = userFunds ? reserves / userFunds : 0

  return (
    <>
      <PageHeader
        title="Wallets"
        actions={<Button variant="secondary" icon={Download} className="max-md:hidden" onClick={() => toast.success("Export started", `${wallets.length} wallets · CSV`)}>Export</Button>}
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="User funds" value={formatMoney(userFunds)} icon={Wallet} tone="brand" meta={<>Across <span className="font-medium text-ink">{wallets.length}</span> wallets (USD value)</>} />
        <StatCard label="Reserves" value={formatMoney(reserves)} icon={Vault} tone={coverage >= 1 ? "success" : "danger"}
          meta={<><span className={cn("font-medium", coverage >= 1 ? "text-success-text" : "text-danger-text")}>{(coverage * 100).toFixed(0)}%</span> of user funds covered</>} />
        <StatCard label="Hot wallets" value={formatMoney(hot.reduce((s, p) => s + p.balance, 0), "USDT")} icon={Flame} tone={lowHot.length ? "danger" : "info"}
          meta={lowHot.length ? <span className="flex items-center gap-1 text-danger-text"><AlertTriangle className="size-3.5" /> {lowHot.length} below threshold</span> : "All above threshold"} />
        <StatCard label="Frozen wallets" value={formatNumber(frozen.length)} icon={Snowflake} tone="info" meta={<><span className="font-medium text-ink">{formatMoney(frozen.reduce((s, w) => s + toUsd(w.balance, w.currency), 0))}</span> locked</>} />
      </div>

      <Card flush>
        <Tabs
          value={tab}
          onChange={(v) => setParams(v === "users" ? {} : { tab: v }, { replace: true })}
          items={[{ value: "users", label: "User wallets", count: wallets.length }, { value: "platform", label: "Platform wallets", count: platform.length }]}
        />
        {tab === "users" ? <UserWallets /> : <PlatformWallets />}
      </Card>
    </>
  )
}
