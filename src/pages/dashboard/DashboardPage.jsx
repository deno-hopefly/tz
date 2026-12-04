import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { ArrowLeftRight, DollarSign, Download, Users, Wallet } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import StatCard from "@/components/ui/StatCard"
import Card from "@/components/ui/Card"
import Button from "@/components/ui/Button"
import Select from "@/components/ui/Select"
import DataTable from "@/components/ui/DataTable"
import StatusBadge from "@/components/ui/StatusBadge"
import ListRow from "@/components/ui/ListRow"
import { CHART, ChartTooltip, axisProps } from "@/components/ui/charts"
import { ATTENTION, RECENT_TRANSACTIONS, SERVICE_MIX, VOLUME } from "@/data/mock"
import { formatDate, formatMoney, formatNumber } from "@/utils/format"
import { cn } from "@/utils/cn"

const RANGE_OPTIONS = [
  { value: "7", label: "Last 7 days" },
  { value: "14", label: "Last 14 days" },
  { value: "30", label: "Last 30 days" },
]
const METRIC_OPTIONS = [
  { value: "volume", label: "Volume (USD)" },
  { value: "count", label: "Transactions" },
]
const TONE_DOT = { warning: "bg-warning", info: "bg-info", danger: "bg-danger" }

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
  { key: "id", header: "Transaction ID", render: (r) => <span className="font-mono text-caption text-secondary">{r.id}</span> },
  { key: "user", header: "User", render: (r) => <span className="text-body-strong">{r.user}</span> },
  { key: "type", header: "Type" },
  { key: "date", header: "Date", render: (r) => <span className="text-secondary">{formatDate(r.date)}</span> },
  { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
  {
    key: "amount", header: "Amount", align: "right",
    render: (r) => (
      <span className={cn("text-body-strong", r.amount > 0 && "text-success-text")}>
        {r.amount > 0 ? "+" : "−"}{formatMoney(Math.abs(r.amount), r.currency)}
      </span>
    ),
  },
]

export default function DashboardPage() {
  const navigate = useNavigate()
  const [range, setRange] = useState("30")
  const [metric, setMetric] = useState("volume")
  const data = VOLUME.slice(-Number(range))
  const total = data.reduce((s, d) => s + d[metric], 0)

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of platform activity"
        actions={
          <>
            <Select value={range} onChange={setRange} options={RANGE_OPTIONS} />
            <Button variant="secondary" icon={Download}>Export</Button>
          </>
        }
      />

      <div className="grid gap-section sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value="12,480" trend={8.2} icon={Users} tone="info"
          meta={<><span className="font-medium text-ink">+1,024</span> new users this month</>} />
        <StatCard label="Wallet balance (AUM)" value="$2.41M" trend={4.6} icon={Wallet} tone="brand"
          meta={<>Held across <span className="font-medium text-ink">6</span> currencies</>} />
        <StatCard label="Today's volume" value="$98,240" trend={13.9} icon={ArrowLeftRight} tone="success"
          meta={<><span className="font-medium text-ink">1,248</span> transactions today</>} />
        <StatCard label="Revenue (MTD)" value="$31,120" trend={-2.1} icon={DollarSign} tone="warning"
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
              leading={<span className={cn("size-2 rounded-pill", TONE_DOT[a.tone])} />}
              title={a.label}
              value={a.count}
            />
          ))}
        </Card>
      </div>

      <div className="grid gap-section xl:grid-cols-3">
        <Card
          title="Recent transactions"
          action={<Button variant="ghost" size="sm" onClick={() => navigate("/transactions")}>View all</Button>}
          className="xl:col-span-2"
          flush
        >
          <DataTable columns={TXN_COLUMNS} rows={RECENT_TRANSACTIONS} />
        </Card>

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
    </>
  )
}
