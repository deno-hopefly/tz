import { useMemo, useState } from "react"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { ArrowLeftRight, Download, FileSpreadsheet, FileText, TrendingUp, UserPlus, Users } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import StatCard from "@/components/ui/StatCard"
import Button from "@/components/ui/Button"
import Select from "@/components/ui/Select"
import Switch from "@/components/ui/Switch"
import { CHART, ChartTooltip, axisProps } from "@/components/ui/charts"
import { toast } from "@/store/toast.store"
import { formatMoney, formatNumber } from "@/utils/format"
import { cn } from "@/utils/cn"

const PERIODS = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
]
const METRICS = [
  { value: "volume", label: "Volume", fmt: (v) => formatMoney(v) },
  { value: "revenue", label: "Revenue", fmt: (v) => formatMoney(v) },
  { value: "txns", label: "Transactions", fmt: (v) => `${formatNumber(v)} txns` },
]
const SERVICES = [["Swap", 0.21], ["Withdrawals", 0.19], ["Card spend", 0.17], ["Deposits", 0.16], ["Transfers", 0.12], ["Bills & recharge", 0.07], ["Travel & hotels", 0.05], ["Vouchers", 0.03]]
const REPORTS = [
  { id: "daily-txn", name: "Daily transactions", text: "Every transaction with fees and status", format: "CSV", schedule: true, icon: FileSpreadsheet },
  { id: "revenue", name: "Monthly revenue", text: "Fees and commission by service", format: "PDF", schedule: true, icon: FileText },
  { id: "kyc", name: "KYC decisions", text: "Approved, rejected and pending KYC with reviewer", format: "CSV", schedule: false, icon: FileSpreadsheet },
  { id: "aml", name: "AML / risk alerts", text: "Alerts, decisions and escalations for compliance", format: "PDF", schedule: true, icon: FileText },
  { id: "growth", name: "User growth", text: "Signups, active users and retention by country", format: "CSV", schedule: false, icon: FileSpreadsheet },
  { id: "safeguard", name: "Safeguarding reconciliation", text: "User funds vs reserves, per currency", format: "PDF", schedule: false, icon: FileText },
]

const compact = (v) => (v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${v}`)

/** Deterministic mock series for a period (replaced by the reports API). */
function makeSeries(days) {
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(Date.now() - (days - 1 - i) * 86400000)
    const wave = 1 + 0.18 * Math.sin(i / 3) + i / (days * 3)
    const weekend = [0, 6].includes(d.getDay()) ? 0.78 : 1
    const volume = Math.round(420000 * wave * weekend + ((i * 7919) % 40000))
    return {
      day: d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" }),
      volume,
      revenue: Math.round(volume * 0.0072),
      txns: Math.round(volume / 118),
      signups: Math.round(38 * wave * weekend + ((i * 31) % 17)),
    }
  })
}

const ChartBox = ({ children }) => (
  <div style={{ height: CHART.height }}>
    <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
  </div>
)

export default function ReportsPage() {
  const period = "30" // reports always cover the last 30 days
  const [metric, setMetric] = useState("volume")
  const [scheduled, setScheduled] = useState(() => Object.fromEntries(REPORTS.map((r) => [r.id, r.schedule])))
  const data = useMemo(() => makeSeries(Number(period)), [period])
  const m = METRICS.find((x) => x.value === metric)

  const total = (k) => data.reduce((s, d) => s + d[k], 0)
  const volume = total("volume")
  const signups = total("signups")
  const kyc = [["Signed up", signups], ["Started KYC", Math.round(signups * 0.82)], ["Submitted", Math.round(signups * 0.64)], ["Approved", Math.round(signups * 0.55)], ["First deposit", Math.round(signups * 0.41)]]
  const services = SERVICES.map(([name, share]) => ({ name, value: Math.round(volume * share) }))

  return (
    <>
      <PageHeader
        title="Reports"
        actions={
          <>
            <Button variant="secondary" icon={Download} onClick={() => toast.success("Export started", `Summary · ${PERIODS.find((p) => p.value === period).label} · PDF`)}>Export</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Total volume" value={compact(volume)} icon={ArrowLeftRight} tone="brand" meta={<><span className="font-medium text-ink">{formatNumber(total("txns"))}</span> transactions</>} />
        <StatCard label="Revenue" value={formatMoney(total("revenue"))} icon={TrendingUp} tone="success" meta="Fees + commission" />
        <StatCard label="New users" value={formatNumber(signups)} icon={UserPlus} tone="info" meta={<><span className="font-medium text-ink">{Math.round((kyc[3][1] / signups) * 100)}%</span> finished KYC</>} />
        <StatCard label="Avg. transaction" value={formatMoney(volume / total("txns"))} icon={Users} tone="warning" meta="Across all services" />
      </div>

      <Card
        title={`${m.label} over time`}
        action={<Select size="sm" value={metric} onChange={setMetric} options={METRICS.map(({ value, label }) => ({ value, label }))} />}
      >
        <ChartBox>
          <AreaChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="repFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART.line} stopOpacity={0.18} />
                <stop offset="100%" stopColor={CHART.line} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={CHART.grid} strokeDasharray="4 4" />
            <XAxis dataKey="day" {...axisProps} interval="preserveStartEnd" minTickGap={28} />
            <YAxis {...axisProps} width={52} tickFormatter={metric === "txns" ? formatNumber : compact} />
            <Tooltip cursor={{ stroke: CHART.ink, strokeDasharray: "4 4", strokeOpacity: 0.3 }} content={<ChartTooltip format={m.fmt} />} />
            <Area type="monotone" dataKey={metric} stroke={CHART.line} strokeWidth={2} fill="url(#repFill)"
              activeDot={{ r: 5, strokeWidth: 2, stroke: CHART.surface, fill: CHART.line }} />
          </AreaChart>
        </ChartBox>
      </Card>

      <div className="grid gap-section xl:grid-cols-2">
        <Card title="New users per day">
          <ChartBox>
            <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={CHART.grid} strokeDasharray="4 4" />
              <XAxis dataKey="day" {...axisProps} interval="preserveStartEnd" minTickGap={28} />
              <YAxis {...axisProps} width={36} allowDecimals={false} />
              <Tooltip cursor={{ fill: CHART.grid, opacity: 0.4 }} content={<ChartTooltip format={(v) => `${v} signups`} />} />
              <Bar dataKey="signups" fill={CHART.line} radius={[4, 4, 0, 0]} maxBarSize={18} />
            </BarChart>
          </ChartBox>
        </Card>

        <Card title="Volume by service">
          <div className="flex flex-col gap-4">
            {services.map((s) => (
              <div key={s.name} className="group flex flex-col gap-1.5" title={`${s.name}: ${formatMoney(s.value)}`}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-body">{s.name}</span>
                  <span className="text-body-strong tabular">{compact(s.value)} <span className="text-caption font-normal text-muted">· {((s.value / volume) * 100).toFixed(0)}%</span></span>
                </div>
                <div className="h-2 overflow-hidden rounded-pill bg-subtle">
                  <div className="h-full rounded-pill bg-brand transition-opacity group-hover:opacity-80" style={{ width: `${(s.value / services[0].value) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Onboarding funnel" subtitle="From signup to first deposit, same period">
        <div className="grid gap-3 sm:grid-cols-5">
          {kyc.map(([label, v], i) => (
            <div key={label} className="flex flex-col gap-2">
              <div className="flex h-32 items-end rounded-sm bg-subtle">
                <div className={cn("w-full rounded-sm bg-brand", i > 0 && "opacity-90")} style={{ height: `${(v / signups) * 100}%` }} />
              </div>
              <span className="text-body-strong tabular">{formatNumber(v)}</span>
              <span className="text-caption text-muted">
                {label}{i > 0 && <> · <span className="font-medium text-ink">{Math.round((v / kyc[i - 1][1]) * 100)}%</span></>}
              </span>
            </div>
          ))}
        </div>
      </Card>

      <Card flush title="Downloadable reports" subtitle="Scheduled reports are emailed to the alert email every Monday 09:00">
        <div className="divide-y divide-line border-t border-line">
          {REPORTS.map((r) => {
            const Icon = r.icon
            return (
              <div key={r.id} className="flex items-center gap-3 px-card py-3 max-md:px-4 md:gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle text-secondary"><Icon className="size-5" strokeWidth={1.75} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-body-strong">{r.name}</span>
                  <span className="block text-caption text-muted">{r.text} · {r.format}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2 text-caption text-secondary max-md:hidden">
                  Weekly email
                  <Switch checked={scheduled[r.id]} label={`Schedule ${r.name}`}
                    onChange={(on) => { setScheduled((s) => ({ ...s, [r.id]: on })); toast.success(on ? "Report scheduled" : "Schedule off", r.name) }} />
                </span>
                {/* mobile: weekly email switch on its own, download as an icon button on the right */}
                <Switch checked={scheduled[r.id]} label={`Schedule ${r.name}`} className="md:hidden"
                  onChange={(on) => { setScheduled((s) => ({ ...s, [r.id]: on })); toast.success(on ? "Report scheduled" : "Schedule off", r.name) }} />
                <Button variant="secondary" size="sm" icon={Download} title="Download" aria-label="Download"
                  className="shrink-0 max-md:size-control-sm max-md:justify-center max-md:gap-0 max-md:px-0 max-md:text-[0px]"
                  onClick={() => toast.success("Generating report", `${r.name} · ${PERIODS.find((p) => p.value === period).label} · ${r.format}`)}>
                  Download
                </Button>
              </div>
            )
          })}
        </div>
      </Card>
    </>
  )
}
