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
import { useIsMobile } from "@/hooks/useMediaQuery"

const feeChip = (f) => {
  const free = describeFee(f) === "Free"
  return <span className={cn("inline-flex rounded-sm px-2 py-1 text-body-strong tabular", free ? "bg-success-bg text-success-text" : "bg-subtle text-ink")}>{describeFee(f)}</span>
}

/** Category chips above the schedule (All · Withdrawals 3 · Deposits 3 ...). */
function GroupChips({ fees, value, onChange }) {
  const items = [{ g: "all", label: "All", n: fees.length }, ...FEE_GROUPS.map((g) => ({ g, label: g, n: fees.filter((f) => f.group === g).length }))]
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto px-card pt-card max-md:px-0 max-md:pt-0">
      {items.map((it) => (
        <button key={it.g} type="button" onClick={() => onChange(it.g)}
          className={cn("flex h-9 shrink-0 items-center gap-2 rounded-pill border px-3.5 text-body transition-colors",
            value === it.g ? "border-ink bg-primary text-on-primary" : "border-line-strong bg-surface text-secondary hover:text-ink")}>
          {it.label}
          <span className={cn("text-caption tabular", value === it.g ? "opacity-70" : "text-muted")}>{it.n}</span>
        </button>
      ))}
    </div>
  )
}

function Schedule({ fees, pendingFor, onEdit }) {
  const mobile = useIsMobile()
  const [grp, setGrp] = useState("all")
  const groups = (grp === "all" ? FEE_GROUPS : [grp])
    .map((g) => ({ g, list: fees.filter((f) => f.group === g) }))
    .filter((x) => x.list.length)
  const total = (list) => formatMoney(list.reduce((s, f) => s + f.revenue, 0))
  const pendingNote = (f) => pendingFor(f.id) && (
    <Link to="/approvals" className="inline-flex items-center gap-1.5 rounded-sm bg-warning-bg px-2 py-1 text-caption text-warning-text hover:underline">
      <Clock className="size-3.5" /> Change pending approval
    </Link>
  )

  if (mobile)
    // mobile: chips, then a small heading per group and one card per fee
    return (
      <div className="dt-mobile flex flex-col gap-section">
        <GroupChips fees={fees} value={grp} onChange={setGrp} />
        {groups.map(({ g, list }) => (
          <section key={g} className="flex flex-col gap-2.5">
            <div className="flex items-baseline justify-between">
              <h3 className="text-overline tracking-wide text-muted uppercase">{g}</h3>
              <span className="text-caption text-muted"><span className="font-medium text-ink tabular">{total(list)}</span> this month</span>
            </div>
            {list.map((f) => (
              <div key={f.id} className="flex flex-col gap-3 rounded-card border border-line bg-surface p-3.5">
                <div className="flex items-start gap-3">
                  <span className="min-w-0 flex-1">
                    <span className="block text-body-strong">{f.name}</span>
                    <span className="block text-caption text-muted">{f.hint}</span>
                  </span>
                  <Button variant="secondary" size="sm" icon={Pencil} disabled={!!pendingFor(f.id)} onClick={() => onEdit(f)}>Edit</Button>
                </div>
                <span className="self-start">{feeChip(f)}</span>
                <dl className="grid grid-cols-2 gap-3 border-t border-line pt-3 text-caption">
                  <div><dt className="text-muted">Volume (month)</dt><dd className="text-body tabular">{f.volume ? formatMoney(f.volume) : "—"}</dd></div>
                  <div className="text-right"><dt className="text-muted">Revenue (month)</dt><dd className="text-body-strong tabular">{formatMoney(f.revenue)}</dd></div>
                </dl>
                {pendingNote(f)}
              </div>
            ))}
          </section>
        ))}
      </div>
    )

  return (
    <>
      <GroupChips fees={fees} value={grp} onChange={setGrp} />
      <div className="dt-desktop mt-card overflow-x-auto border-t border-line">
        <table className="w-full text-body">
          <thead>
            <tr className="h-row-head bg-subtle text-left text-muted">
              <th className="px-card font-medium">Service</th>
              <th className="px-3 font-medium">Fee</th>
              <th className="px-3 text-right font-medium">Volume (month)</th>
              <th className="px-3 text-right font-medium">Revenue (month)</th>
              <th className="w-24 px-card text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {groups.map(({ g, list }) => (
              <Fragment key={g}>
                <tr className="border-t border-line">
                  <td colSpan={5} className="px-card pt-5 pb-2">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="text-body-strong">{g} <span className="ml-1 text-caption font-normal text-muted">{list.length} services</span></span>
                      <span className="text-caption text-muted">Revenue <span className="font-medium text-ink tabular">{total(list)}</span></span>
                    </span>
                  </td>
                </tr>
                {list.map((f) => (
                  <tr key={f.id} className="h-row border-t border-line/60 transition-colors hover:bg-page">
                    <td className="data-cell px-card py-3">
                      <span className="block">{f.name}</span>
                      <span data-keep className="block text-caption text-muted">{f.hint}</span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="flex flex-col items-start gap-1.5">{feeChip(f)}{pendingNote(f)}</span>
                    </td>
                    <td className="data-cell px-3 text-right tabular">{f.volume ? formatMoney(f.volume) : "—"}</td>
                    <td className="data-cell px-3 text-right tabular">{formatMoney(f.revenue)}</td>
                    <td className="px-card text-right">
                      <Button variant="secondary" size="sm" icon={Pencil} disabled={!!pendingFor(f.id)} onClick={() => onEdit(f)}>Edit</Button>
                    </td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </>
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
    <div className="dt-mobile grid gap-3 p-card max-md:px-0 max-md:pt-0 md:gap-section lg:grid-cols-2">
      <div className="flex flex-col gap-stack max-md:rounded-card max-md:border max-md:border-line max-md:bg-surface max-md:p-4">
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
      <div className="flex flex-col gap-stack max-md:rounded-card max-md:border max-md:border-line max-md:bg-surface max-md:p-4">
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

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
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
