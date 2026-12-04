import { Fragment, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Clock, Coins, Handshake, Pencil, Percent, TrendingUp } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import StatCard from "@/components/ui/StatCard"
import Button from "@/components/ui/Button"
import Tabs from "@/components/ui/Tabs"
import StatusBadge from "@/components/ui/StatusBadge"
import EditFeeModal from "@/components/fees/EditFeeModal"
import { FEE_GROUPS, describeFee } from "@/data/fees.mock"
import { useFeesStore } from "@/store/fees.store"
import { useApprovalsStore } from "@/store/approvals.store"
import { formatMoney, formatNumber } from "@/utils/format"
import { cn } from "@/utils/cn"

function Schedule({ fees, pendingFor, onEdit }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-body">
        <thead>
          <tr className="h-row-head border-b border-line text-left text-caption text-muted">
            <th className="px-card font-medium">Service</th>
            <th className="px-3 font-medium">Fee</th>
            <th className="px-3 text-right font-medium">Volume (month)</th>
            <th className="px-3 text-right font-medium">Revenue (month)</th>
            <th className="w-24 px-card" />
          </tr>
        </thead>
        <tbody>
          {FEE_GROUPS.map((g) => (
            <Fragment key={g}>
              <tr className="border-b border-line bg-subtle">
                <td colSpan={5} className="px-card py-2 text-overline uppercase text-muted">{g}</td>
              </tr>
              {fees.filter((f) => f.group === g).map((f) => {
                const pending = pendingFor(f.id)
                return (
                  <tr key={f.id} className="h-row border-b border-line">
                    <td className="px-card py-2.5">
                      <span className="block text-body-strong">{f.name}</span>
                      <span className="block text-caption text-muted">{f.hint}</span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="flex flex-col items-start gap-1">
                        <span className={cn("font-medium tabular", describeFee(f) === "Free" && "text-success-text")}>{describeFee(f)}</span>
                        {pending && (
                          <Link to="/approvals" className="flex items-center gap-1 text-caption text-warning-text hover:underline">
                            <Clock className="size-3.5" /> Change pending approval
                          </Link>
                        )}
                      </span>
                    </td>
                    <td className="px-3 text-right text-secondary tabular">{f.volume ? formatMoney(f.volume) : "—"}</td>
                    <td className="px-3 text-right font-medium tabular">{formatMoney(f.revenue)}</td>
                    <td className="px-card text-right">
                      <Button variant="secondary" size="sm" icon={Pencil} disabled={!!pending} onClick={() => onEdit(f)}>Edit</Button>
                    </td>
                  </tr>
                )
              })}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Revenue({ fees }) {
  const total = fees.reduce((s, f) => s + f.revenue, 0)
  const byGroup = FEE_GROUPS.map((g) => ({ g, v: fees.filter((f) => f.group === g).reduce((s, f) => s + f.revenue, 0) })).sort((a, b) => b.v - a.v)
  const top = [...fees].filter((f) => f.revenue).sort((a, b) => b.revenue - a.revenue)

  const Bars = ({ rows }) => (
    <div className="flex flex-col gap-4">
      {rows.map(([label, v]) => (
        <div key={label} className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="truncate text-body">{label}</span>
            <span className="shrink-0 text-body-strong tabular">{formatMoney(v)} <span className="text-caption font-normal text-muted">· {total ? ((v / total) * 100).toFixed(1) : 0}%</span></span>
          </div>
          <div className="h-2 overflow-hidden rounded-pill bg-subtle">
            <div className="h-full rounded-pill bg-brand" style={{ width: `${total ? (v / top[0].revenue) * 100 : 0}%` }} />
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <div className="grid gap-section p-card lg:grid-cols-2">
      <div className="flex flex-col gap-stack">
        <h3>By category</h3>
        <div className="flex flex-col gap-4">
          {byGroup.map(({ g, v }) => (
            <div key={g} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-body">{g}</span>
                <span className="text-body-strong tabular">{formatMoney(v)} <span className="text-caption font-normal text-muted">· {((v / total) * 100).toFixed(1)}%</span></span>
              </div>
              <div className="h-2 overflow-hidden rounded-pill bg-subtle">
                <div className="h-full rounded-pill bg-brand" style={{ width: `${(v / byGroup[0].v) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-stack">
        <h3>Top services</h3>
        <Bars rows={top.slice(0, 8).map((f) => [f.name, f.revenue])} />
      </div>
    </div>
  )
}

export default function FeesPage() {
  const fees = useFeesStore((s) => s.fees)
  const requests = useApprovalsStore((s) => s.requests)
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") === "revenue" ? "revenue" : "schedule"
  const [edit, setEdit] = useState(null)

  const pendingFees = requests.filter((r) => r.type === "fee" && r.status === "Pending")
  const pendingFor = (id) => pendingFees.find((r) => r.payload?.feeId === id)
  const feeRev = fees.filter((f) => f.kind === "fee").reduce((s, f) => s + f.revenue, 0)
  const comRev = fees.filter((f) => f.kind === "commission").reduce((s, f) => s + f.revenue, 0)
  const paidVolume = fees.filter((f) => f.kind === "fee" && f.volume).reduce((s, f) => s + f.volume, 0)

  return (
    <>
      <PageHeader title="Fees & commission" />

      <div className="grid gap-section sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue this month" value={formatMoney(feeRev + comRev)} icon={TrendingUp} tone="success" meta="Fees + partner commission" />
        <StatCard label="User fees" value={formatMoney(feeRev)} icon={Percent} tone="brand"
          meta={<>Effective rate <span className="font-medium text-ink">{((feeRev / paidVolume) * 100).toFixed(2)}%</span> of volume</>} />
        <StatCard label="Partner commission" value={formatMoney(comRev)} icon={Handshake} tone="info" meta="Recharge, vouchers, travel" />
        <StatCard label="Pending changes" value={formatNumber(pendingFees.length)} icon={Coins} tone="warning"
          meta={<Link to="/approvals" className="hover:underline">Waiting in Approvals</Link>} />
      </div>

      <Card flush>
        <Tabs
          value={tab}
          onChange={(v) => setParams(v === "schedule" ? {} : { tab: v }, { replace: true })}
          items={[{ value: "schedule", label: "Fee schedule", count: fees.length }, { value: "revenue", label: "Revenue" }]}
        />
        {tab === "schedule" ? <Schedule fees={fees} pendingFor={pendingFor} onEdit={setEdit} /> : <Revenue fees={fees} />}
      </Card>

      {edit && <EditFeeModal fee={edit} onClose={() => setEdit(null)} />}
    </>
  )
}
