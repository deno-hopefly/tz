import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { ArrowLeftRight, ArrowUpRight, ChevronRight, CreditCard, DollarSign, Headphones, ShieldCheck, Smartphone, Users, Wallet } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import StatCard from "@/components/ui/StatCard"
import Card from "@/components/ui/Card"
import Button from "@/components/ui/Button"
import Select from "@/components/ui/Select"
import DataTable from "@/components/ui/DataTable"
import StatusBadge from "@/components/ui/StatusBadge"
import ListRow from "@/components/ui/ListRow"
import { CHART, ChartTooltip, axisProps } from "@/components/ui/charts"
import TransactionModal from "@/components/transactions/TransactionModal"
import { TxnAmount, TxnType } from "@/components/transactions/txnUi"
import { useTransactionsStore } from "@/store/transactions.store"
import { useIsMobile } from "@/hooks/useMediaQuery"
import { ATTENTION, SERVICE_MIX, VOLUME } from "@/data/mock"
import { formatDate, formatMoney, formatNumber } from "@/utils/format"
import { cn } from "@/utils/cn"

const METRIC_OPTIONS = [
  { value: "volume", label: "Volume (USD)" },
  { value: "count", label: "Transactions" },
]
const TONE_ICON = {
  warning: "bg-warning-bg text-warning-text",
  info: "bg-info-bg text-info-text",
  danger: "bg-danger-bg text-danger-text",
}
const ATTENTION_ICON = { "/kyc": ShieldCheck, "/withdrawals": ArrowUpRight, "/support": Headphones, "/recharge": Smartphone, "/cards": CreditCard }

const compactUsd = (v) => (v >= 1000 ? `$${v / 1000}k` : `$${v}`)

function VolumeChart({ data, metric }) {
  const isUsd = metric === "volume"
  return (
    <div style={{ height: CHART.height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="volFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART.line} stopOpacity={0.18} />
              <stop offset="100%" stopColor={CHART.line} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={CHART.grid} strokeDasharray="4 4" />
          <XAxis dataKey="day" {...axisProps} interval="preserveStartEnd" minTickGap={24} />
          <YAxis {...axisProps} width={48} tickFormatter={isUsd ? compactUsd : formatNumber} />
          <Tooltip
            cursor={{ stroke: CHART.ink, strokeDasharray: "4 4", strokeOpacity: 0.3 }}
            content={<ChartTooltip format={isUsd ? (v) => formatMoney(v) : (v) => `${formatNumber(v)} txns`} />}
          />
          <Area
            type="monotone"
            dataKey={metric}
            stroke={CHART.line}
            strokeWidth={2}
            fill="url(#volFill)"
            activeDot={{ r: 5, strokeWidth: 2, stroke: CHART.surface, fill: CHART.line }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

const TXN_COLUMNS = [
  { key: "type", header: "Transaction", render: (r) => <TxnType txn={r} /> },
  { key: "user", header: "User", render: (r) => <span className="text-body-strong">{r.userName}</span> },
  { key: "id", header: "Transaction ID", render: (r) => <span className="font-mono text-caption text-secondary">{r.id}</span> },
  { key: "date", header: "Date", render: (r) => <span className="text-secondary">{formatDate(r.date)}</span> },
  { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
  { key: "amount", header: "Amount", align: "right", render: (r) => <TxnAmount txn={r} /> },
]

/** Mobile: each transaction is its own card - tap opens the details sheet. */
function TxnCards({ rows, onOpen }) {
  return (
    <div className="flex flex-col gap-2.5">
      {rows.map((t) => (
        <button key={t.id} type="button" onClick={() => onOpen(t.id)}
          className="flex w-full items-center gap-3 rounded-card border border-line bg-surface p-3.5 text-left active:bg-subtle">
          <span className="min-w-0 flex-1"><TxnType txn={{ ...t, description: `${t.userName} · ${formatDate(t.date)}` }} /></span>
          <span className="flex shrink-0 flex-col items-end gap-1">
            <TxnAmount txn={t} />
            <StatusBadge status={t.status} />
          </span>
        </button>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const range = "30" // chart always shows the last 30 days
  const [metric, setMetric] = useState("volume")
  const data = VOLUME.slice(-Number(range))
  const total = data.reduce((s, d) => s + d[metric], 0)
  const mobile = useIsMobile()
  const [openTxn, setOpenTxn] = useState(null)
  const allTxns = useTransactionsStore((s) => s.transactions)
  const recent = [...allTxns].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6)

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of platform activity"
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Total users" value="12,480" icon={Users} tone="info"
          meta={<><span className="font-medium text-ink">+1,024</span> new users this month</>} />
        <StatCard label="Wallet balance (AUM)" value="$2.41M" icon={Wallet} tone="brand"
          meta={<>Held across <span className="font-medium text-ink">6</span> currencies</>} />
        <StatCard label="Today's volume" value="$98,240" icon={ArrowLeftRight} tone="success"
          meta={<><span className="font-medium text-ink">1,248</span> transactions today</>} />
        <StatCard label="Revenue (MTD)" value="$31,120" icon={DollarSign} tone="warning"
          meta={<>Fees, FX markup & commission</>} />
      </div>

      <div className="grid gap-section xl:grid-cols-3">
        <Card
          title="Transaction volume"
          subtitle={`${metric === "volume" ? formatMoney(total) : formatNumber(total) + " transactions"} in the last ${range} days`}
          action={<Select size="sm" value={metric} onChange={setMetric} options={METRIC_OPTIONS} />}
          className="xl:col-span-2"
        >
          <VolumeChart data={data} metric={metric} />
        </Card>

        <Card title="Needs attention" subtitle="Items waiting for an admin" flush>
          {ATTENTION.map((a) => (
            <ListRow
              key={a.label}
              to={a.to}
              leading={(() => { const I = ATTENTION_ICON[a.to] || ChevronRight; return <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-sm", TONE_ICON[a.tone])}><I className="size-4" strokeWidth={1.75} /></span> })()}
              title={a.label}
              value={a.count}
            />
          ))}
        </Card>
      </div>

      <div className="grid gap-section xl:grid-cols-3">
        {mobile ? (
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2>Recent transactions</h2>
              <Button variant="ghost" size="sm" onClick={() => navigate("/transactions")}>View all</Button>
            </div>
            <TxnCards rows={recent} onOpen={setOpenTxn} />
          </section>
        ) : (
          <Card
            title="Recent transactions"
            action={<Button variant="ghost" size="sm" onClick={() => navigate("/transactions")}>View all</Button>}
            className="xl:col-span-2"
            flush
          >
            <DataTable columns={TXN_COLUMNS} rows={recent} onRowClick={(t) => setOpenTxn(t.id)} />
          </Card>
        )}

        <Card title="Volume by service" subtitle="Share of this month's volume">
          <div className="flex flex-col gap-stack">
            {SERVICE_MIX.map((s, i) => (
              <div key={s.label} className="flex flex-col gap-2">
                <div className="flex justify-between">
                  <span className="text-body">{s.label}</span>
                  <span className="text-body-strong tabular">{s.value}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-pill bg-subtle">
                  <div className={cn("h-full rounded-pill", i === 0 ? "bg-brand" : "bg-primary")} style={{ width: `${s.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
      {openTxn && <TransactionModal txnId={openTxn} onClose={() => setOpenTxn(null)} />}
    </>
  )
}
