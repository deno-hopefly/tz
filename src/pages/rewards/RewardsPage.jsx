import { useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Award, Coins, Gift, Minus, Pencil, Plus, Scale, Search, Sparkles, TrendingDown, Users } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import StatCard from "@/components/ui/StatCard"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Select from "@/components/ui/Select"
import Tabs from "@/components/ui/Tabs"
import Switch from "@/components/ui/Switch"
import DataTable from "@/components/ui/DataTable"
import Pagination from "@/components/ui/Pagination"
import StatusBadge from "@/components/ui/StatusBadge"
import Avatar from "@/components/ui/Avatar"
import Modal from "@/components/ui/Modal"
import { POINT_VALUE_USD, memberBalance } from "@/data/loyalty.mock"
import { useLoyaltyStore } from "@/store/loyalty.store"
import { useUsersStore } from "@/store/users.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney, formatNumber } from "@/utils/format"
import { cn } from "@/utils/cn"

const pts = (n) => `${formatNumber(n)} pts`
const usd = (n) => formatMoney(n * POINT_VALUE_USD)
const num = (v) => v.replace(/[^\d]/g, "")

function RuleModal({ rule, onClose }) {
  const updateRule = useLoyaltyStore((s) => s.updateRule)
  const [points, setPoints] = useState(String(rule.points))
  const [cap, setCap] = useState(rule.monthlyCap == null ? "" : String(rule.monthlyCap))
  const p = Number(points)
  const err = !(p > 0) ? "Enter points" : rule.type === "perDollar" && p > 20 ? "Max 20 per $1" : null
  const cost = rule.type === "perDollar" ? `${((p * POINT_VALUE_USD) * 100).toFixed(1)}% back` : `${formatMoney(p * POINT_VALUE_USD)} per user`
  return (
    <Modal open onClose={onClose} size="sm" icon={Pencil} title={rule.name} subtitle={rule.hint}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button disabled={!!err} onClick={() => { updateRule(rule.id, { points: p, monthlyCap: cap === "" ? null : Number(cap) }); toast.success("Rule updated", rule.name); onClose() }}>Save</Button></>}>
      <div className="flex flex-col gap-stack">
        <Input label={rule.type === "perDollar" ? "Points per $1 spent" : "Points given"} placeholder="e.g. 10" inputMode="numeric" value={points} onChange={(e) => setPoints(num(e.target.value))} error={err} />
        <Input label="Monthly cap per user" placeholder="No cap" inputMode="numeric" value={cap} onChange={(e) => setCap(num(e.target.value))} />
        {!err && <p className="rounded-sm bg-subtle px-4 py-3 text-body">Costs TizoPay <span className="font-medium">{cost}</span> <span className="text-caption text-muted">(100 pts = $1)</span></p>}
      </div>
    </Modal>
  )
}

function Rules() {
  const rules = useLoyaltyStore((s) => s.rules)
  const updateRule = useLoyaltyStore((s) => s.updateRule)
  const [edit, setEdit] = useState(null)
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-body">
          <thead>
            <tr className="h-row-head border-b border-line text-left text-caption text-muted">
              <th className="px-card font-medium">Action</th>
              <th className="px-3 font-medium">Earns</th>
              <th className="px-3 text-right font-medium">Monthly cap</th>
              <th className="px-3 text-right font-medium">Given (30d)</th>
              <th className="px-3 text-center font-medium">Live</th>
              <th className="w-24 px-card" />
            </tr>
          </thead>
          <tbody>
            {rules.map((r) => (
              <tr key={r.id} className="h-row border-b border-line last:border-0">
                <td className="px-card py-2.5"><span className="block text-body-strong">{r.name}</span><span className="block text-caption text-muted">{r.hint}</span></td>
                <td className="px-3 font-medium tabular">{r.type === "perDollar" ? `${r.points} pts per $1` : pts(r.points)}</td>
                <td className="px-3 text-right tabular text-secondary">{r.monthlyCap ? pts(r.monthlyCap) : "No cap"}</td>
                <td className="px-3 text-right tabular"><span className="block">{pts(r.earned30d)}</span><span className="block text-caption text-muted">{usd(r.earned30d)}</span></td>
                <td className="px-3"><span className="flex justify-center"><Switch checked={r.enabled} label={r.name} onChange={(on) => { updateRule(r.id, { enabled: on }); toast.success(`${r.name} ${on ? "on" : "off"}`) }} /></span></td>
                <td className="px-card text-right"><Button variant="secondary" size="sm" icon={Pencil} onClick={() => setEdit(r)}>Edit</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {edit && <RuleModal rule={edit} onClose={() => setEdit(null)} />}
    </>
  )
}

function RewardModal({ reward, onClose }) {
  const saveReward = useLoyaltyStore((s) => s.saveReward)
  const [name, setName] = useState(reward?.name || "")
  const [kind, setKind] = useState(reward?.kind || "Cashback")
  const [cost, setCost] = useState(reward ? String(reward.cost) : "")
  const [stock, setStock] = useState(reward?.stock == null ? "" : String(reward.stock))
  const valid = name.trim() && Number(cost) > 0
  const save = () => {
    saveReward({ id: reward?.id || `rw-${Date.now() % 100000}`, redeemed30d: 0, enabled: true, ...reward, name: name.trim(), kind, cost: Number(cost), stock: stock === "" ? null : Number(stock) })
    toast.success(reward ? "Reward updated" : "Reward added", name.trim())
    onClose()
  }
  return (
    <Modal open onClose={onClose} size="sm" icon={Gift} title={reward ? "Edit reward" : "New reward"}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!valid} onClick={save}>Save</Button></>}>
      <div className="flex flex-col gap-stack">
        <Input label="Name" placeholder="e.g. $10 cashback" value={name} onChange={(e) => setName(e.target.value)} />
        <Select label="Type" className="w-full" value={kind} onChange={setKind} options={["Cashback", "Voucher", "Fee waiver", "Card"].map((k) => ({ value: k, label: k }))} />
        <div className="grid grid-cols-2 gap-stack">
          <Input label="Cost (points)" placeholder="e.g. 500" inputMode="numeric" value={cost} onChange={(e) => setCost(num(e.target.value))} />
          <Input label="Stock" placeholder="Unlimited" inputMode="numeric" value={stock} onChange={(e) => setStock(num(e.target.value))} />
        </div>
        {Number(cost) > 0 && <p className="text-caption text-muted">Users spend points worth {usd(Number(cost))}.</p>}
      </div>
    </Modal>
  )
}

function Rewards() {
  const rewards = useLoyaltyStore((s) => s.rewards)
  const saveReward = useLoyaltyStore((s) => s.saveReward)
  const [edit, setEdit] = useState(null) // reward | "new"
  return (
    <>
      <div className="grid gap-section p-card md:grid-cols-2 xl:grid-cols-3">
        {rewards.map((r) => {
          const out = r.stock === 0
          return (
            <div key={r.id} className={cn("flex flex-col gap-3 rounded-card border p-card", r.enabled ? "border-line" : "border-line opacity-70")}>
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle text-secondary"><Gift className="size-5" strokeWidth={1.75} /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-body-strong">{r.name}</p>
                  <p className="text-caption text-muted">{r.kind}</p>
                </div>
                <Switch checked={r.enabled} label={r.name} onChange={(on) => { saveReward({ ...r, enabled: on }); toast.success(`${r.name} ${on ? "on" : "off"}`) }} />
              </div>
              <p className="text-h3 tabular">{pts(r.cost)} <span className="text-caption font-normal text-muted">≈ {usd(r.cost)}</span></p>
              <div className="mt-auto flex items-center gap-2 border-t border-line pt-3 text-caption text-muted">
                <span className="flex-1">{formatNumber(r.redeemed30d)} redeemed (30d)</span>
                {out ? <StatusBadge status="Out of stock" tone="danger" /> : r.stock != null && r.stock < 20 ? <StatusBadge status={`${r.stock} left`} tone="warning" /> : <span>{r.stock == null ? "Unlimited" : `${r.stock} left`}</span>}
                <Button variant="ghost" size="icon" className="size-control-sm" aria-label="Edit" onClick={() => setEdit(r)}><Pencil className="size-4" /></Button>
              </div>
            </div>
          )
        })}
        <button onClick={() => setEdit("new")} className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-card border border-dashed border-line-strong text-secondary hover:border-ink hover:text-ink">
          <Plus className="size-5" /> <span className="text-body-strong">Add reward</span>
        </button>
      </div>
      {edit && <RewardModal reward={edit === "new" ? null : edit} onClose={() => setEdit(null)} />}
    </>
  )
}

function AdjustModal({ onClose }) {
  const users = useUsersStore((s) => s.users)
  const add = useLoyaltyStore((s) => s.addActivity)
  const me = useAuthStore((s) => s.user?.name)
  const [userId, setUserId] = useState("")
  const [type, setType] = useState("add")
  const [amount, setAmount] = useState("")
  const [reason, setReason] = useState("")
  const n = Number(amount)
  const bal = userId ? memberBalance(userId) : 0
  const err = amount && (n > 10000 ? "Max 10,000 at once" : type === "remove" && n > bal ? "More than the user's balance" : null)
  const valid = userId && n > 0 && !err && reason.trim().length >= 5
  const save = () => {
    const u = users.find((x) => x.id === userId)
    add({ userId, userName: u.name, type: "adjust", text: `Manual ${type === "add" ? "credit" : "debit"} · ${reason.trim()}`, points: type === "add" ? n : -n, by: me })
    toast.success("Points adjusted", `${type === "add" ? "+" : "−"}${pts(n)} · ${u.name}`)
    onClose()
  }
  return (
    <Modal open onClose={onClose} size="sm" icon={Scale} title="Adjust points"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!valid} onClick={save}>Save</Button></>}>
      <div className="flex flex-col gap-stack">
        <Select label="User" className="w-full" value={userId} placeholder="Choose a user" onChange={setUserId} options={users.map((u) => ({ value: u.id, label: `${u.name} · ${u.id}` }))} />
        {userId && <p className="text-caption text-muted">Balance {pts(bal)}</p>}
        <div className="grid grid-cols-2 gap-2">
          {[["add", Plus, "Add"], ["remove", Minus, "Remove"]].map(([v, Icon, l]) => (
            <button key={v} type="button" onClick={() => setType(v)} className={cn("flex h-control items-center justify-center gap-2 rounded-sm border text-body", type === v ? "border-ink font-medium" : "border-line text-secondary")}>
              <Icon className="size-4" /> {l}
            </button>
          ))}
        </div>
        <Input label="Points" placeholder="e.g. 250" inputMode="numeric" value={amount} onChange={(e) => setAmount(num(e.target.value))} error={err} />
        <Input label="Reason" placeholder="e.g. Missing points for TXN-88231" value={reason} onChange={(e) => setReason(e.target.value)} />
      </div>
    </Modal>
  )
}

function Activity() {
  const activity = useLoyaltyStore((s) => s.activity)
  const [q, setQ] = useState("")
  const [type, setType] = useState("all")
  const [page, setPage] = useState(1)
  const [adjust, setAdjust] = useState(false)
  const rows = useMemo(() => activity.filter((a) => (type === "all" || a.type === type) && `${a.userName} ${a.userId} ${a.text}`.toLowerCase().includes(q.toLowerCase())), [activity, type, q])
  const columns = [
    { key: "u", header: "User", render: (a) => <span className="flex items-center gap-3"><Avatar name={a.userName} /><span className="min-w-0"><span className="block text-body-strong">{a.userName}</span><span className="block font-mono text-caption text-muted">{a.userId}</span></span></span> },
    { key: "t", header: "Activity", render: (a) => <span className="flex flex-col"><span>{a.text}</span>{a.by && <span className="text-caption text-muted">by {a.by}</span>}</span> },
    { key: "ty", header: "Type", render: (a) => <StatusBadge status={{ earn: "Earned", redeem: "Redeemed", expire: "Expired", adjust: "Adjusted" }[a.type]} tone={{ earn: "success", redeem: "info", expire: "neutral", adjust: "warning" }[a.type]} /> },
    { key: "d", header: "Date", render: (a) => <span className="text-secondary">{formatDate(a.at)}</span> },
    { key: "p", header: "Points", align: "right", render: (a) => <span className={cn("text-body-strong tabular", a.points > 0 && "text-success-text")}>{a.points > 0 ? "+" : "−"}{formatNumber(Math.abs(a.points))}</span> },
  ]
  return (
    <>
      <div className="flex flex-wrap items-center gap-3 p-card">
        <Input icon={Search} placeholder="Search user or activity" value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} className="w-full sm:w-64" />
        <Select value={type} onChange={(v) => { setType(v); setPage(1) }} options={[{ value: "all", label: "All types" }, { value: "earn", label: "Earned" }, { value: "redeem", label: "Redeemed" }, { value: "expire", label: "Expired" }, { value: "adjust", label: "Adjusted" }]} />
        <Button variant="secondary" icon={Scale} className="ml-auto" onClick={() => setAdjust(true)}>Adjust points</Button>
      </div>
      <DataTable columns={columns} rows={rows.slice((page - 1) * 12, page * 12)} empty={{ icon: Award, title: "No activity", text: "Try changing the filters." }} />
      <div className="border-t border-line"><Pagination page={page} pageSize={12} total={rows.length} onChange={setPage} /></div>
      {adjust && <AdjustModal onClose={() => setAdjust(false)} />}
    </>
  )
}

export default function RewardsPage() {
  const rules = useLoyaltyStore((s) => s.rules)
  const rewards = useLoyaltyStore((s) => s.rewards)
  const [params, setParams] = useSearchParams()
  const tab = ["rewards", "activity"].includes(params.get("tab")) ? params.get("tab") : "rules"

  const issued = rules.reduce((s, r) => s + r.earned30d, 0)
  const redeemed = rewards.reduce((s, r) => s + r.redeemed30d * r.cost, 0)
  const outstanding = 18_420_000 + issued - redeemed // mock: all unspent points

  return (
    <>
      <PageHeader title="Loyalty & rewards" />

      <div className="grid gap-section sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Points given (30d)" value={pts(issued)} icon={Sparkles} tone="brand" meta={<>Worth <span className="font-medium text-ink">{usd(issued)}</span></>} />
        <StatCard label="Points redeemed (30d)" value={pts(redeemed)} icon={Gift} tone="success" meta={<><span className="font-medium text-ink">{((redeemed / issued) * 100).toFixed(0)}%</span> of points given</>} />
        <StatCard label="Points liability" value={usd(outstanding)} icon={TrendingDown} tone="warning" meta={<>{pts(outstanding)} not spent yet</>} />
        <StatCard label="Active members" value={formatNumber(21840)} icon={Users} tone="info" meta="Earned or redeemed in 90 days" />
      </div>

      <Card flush>
        <Tabs value={tab} onChange={(v) => setParams(v === "rules" ? {} : { tab: v }, { replace: true })}
          items={[{ value: "rules", label: "Earning rules", count: rules.length }, { value: "rewards", label: "Rewards", count: rewards.length }, { value: "activity", label: "Point activity" }]} />
        {tab === "rules" ? <Rules /> : tab === "rewards" ? <Rewards /> : <Activity />}
      </Card>
      <p className="flex items-center gap-1.5 text-caption text-muted"><Coins className="size-3.5" /> 100 points = $1. Points expire 12 months after they're earned.</p>
    </>
  )
}
