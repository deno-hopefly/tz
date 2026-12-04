import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { ArrowDown, ArrowUp, Coins, Pencil, Plus, Radio, Repeat, TrendingUp } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import StatCard from "@/components/ui/StatCard"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Select from "@/components/ui/Select"
import Tabs from "@/components/ui/Tabs"
import Switch from "@/components/ui/Switch"
import StatusBadge from "@/components/ui/StatusBadge"
import Modal from "@/components/ui/Modal"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { CAPABILITIES } from "@/data/currencies.mock"
import { useCurrenciesStore } from "@/store/currencies.store"
import { toast } from "@/store/toast.store"
import { formatMoney, formatNumber } from "@/utils/format"
import { cn } from "@/utils/cn"
import { useIsMobile } from "@/hooks/useMediaQuery"

const TICK_MS = 5000
const fmtRate = (v) => v.toLocaleString("en-US", { minimumFractionDigits: v > 10 ? 3 : 4, maximumFractionDigits: v > 10 ? 3 : 5 })
const secsAgo = (iso) => Math.max(0, Math.round((Date.now() - new Date(iso)) / 1000))

function AddCurrencyModal({ onClose }) {
  const currencies = useCurrenciesStore((s) => s.currencies)
  const addCurrency = useCurrenciesStore((s) => s.addCurrency)
  const [code, setCode] = useState("")
  const [name, setName] = useState("")
  const [type, setType] = useState("Fiat")
  const [networks, setNetworks] = useState("")
  const exists = currencies.some((c) => c.code === code)
  const codeErr = code && (!/^[A-Z]{3,5}$/.test(code) ? "3–5 capital letters, e.g. SGD" : exists ? "Already added" : null)
  const valid = code && !codeErr && name.trim()

  const save = () => {
    addCurrency({
      code, name: name.trim(), type, symbol: code, decimals: type === "Crypto" ? 6 : 2,
      networks: networks.split(",").map((n) => n.trim()).filter(Boolean), wallets: 0, balance: 0,
      caps: Object.fromEntries(CAPABILITIES.map((c) => [c.key, false])),
    })
    toast.success("Currency added", `${code} is off for users until you turn features on`)
    onClose()
  }

  return (
    <Modal open onClose={onClose} size="sm" icon={Coins} title="Add currency"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!valid} onClick={save}>Add currency</Button></>}>
      <div className="flex flex-col gap-stack">
        <div className="grid grid-cols-2 gap-stack">
          <Input label="Code" placeholder="SGD" value={code} onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 5))} error={codeErr} />
          <Select label="Type" className="w-full" value={type} onChange={setType} options={[{ value: "Fiat", label: "Fiat" }, { value: "Crypto", label: "Crypto" }]} />
        </div>
        <Input label="Name" placeholder="Singapore Dollar" value={name} onChange={(e) => setName(e.target.value)} />
        <Input label={type === "Crypto" ? "Networks" : "Payment rails"} placeholder={type === "Crypto" ? "TRC20, ERC20" : "FAST, SWIFT"} value={networks} onChange={(e) => setNetworks(e.target.value)} />
        <p className="text-caption text-muted">New currencies start with every feature off. Add an exchange rate source with the backend team before turning on swap.</p>
      </div>
    </Modal>
  )
}

function CurrencyList() {
  const currencies = useCurrenciesStore((s) => s.currencies)
  const setCap = useCurrenciesStore((s) => s.setCap)
  const [confirm, setConfirm] = useState(null) // { c, cap }
  const mobile = useIsMobile()

  const toggle = (c, cap, on) => {
    // turning OFF hits users who already use it -> confirm. Turning on is instant.
    if (!on && c.wallets > 0) return setConfirm({ c, cap })
    setCap(c.code, cap.key, on)
    toast.success(`${c.code} ${cap.label.toLowerCase()} ${on ? "on" : "off"}`)
  }

  return (
    <>
      {mobile ? (
        // mobile: one card per currency - feature switches as rows
        <div className="dt-mobile flex flex-col gap-2.5">
          {currencies.map((c) => {
            const live = Object.values(c.caps).some(Boolean)
            return (
              <div key={c.code} className="flex flex-col gap-3 rounded-card border border-line bg-surface p-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-subtle text-caption font-semibold">{c.symbol.length <= 2 ? c.symbol : c.code.slice(0, 2)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-body-strong">{c.code}</span>
                    <span className="block truncate text-caption text-muted">{c.name} · {c.type}</span>
                  </span>
                  <StatusBadge status={live ? "Active" : "Disabled"} tone={live ? "success" : "neutral"} />
                </div>
                <div className="flex items-center justify-between gap-3 text-caption">
                  <span className="flex flex-wrap gap-1">
                    {c.networks.map((n) => <span key={n} className="rounded-sm bg-subtle px-1.5 py-0.5 text-secondary">{n}</span>)}
                  </span>
                  <span className="shrink-0 text-muted"><span className="font-medium text-ink tabular">{formatNumber(c.wallets)}</span> wallets</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {CAPABILITIES.map((cap) => (
                    <div key={cap.key} className="flex items-center justify-between gap-2 rounded-sm bg-subtle/70 py-2 pr-2 pl-3 whitespace-nowrap last:odd:col-span-2">
                      <span className="text-body">{cap.label}</span>
                      <Switch checked={c.caps[cap.key]} label={`${c.code} ${cap.label}`}
                        disabled={cap.key !== "hold" && !c.caps.hold}
                        onChange={(on) => toggle(c, cap, on)} />
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-body">
          <thead>
            <tr className="h-row-head border-b border-line text-left text-caption text-muted">
              <th className="px-card font-medium">Currency</th>
              <th className="px-3 font-medium">Networks</th>
              <th className="px-3 text-right font-medium">Wallets</th>
              {CAPABILITIES.map((c) => <th key={c.key} className="px-3 text-center font-medium" title={c.hint}>{c.label}</th>)}
              <th className="px-card font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {currencies.map((c) => {
              const live = Object.values(c.caps).some(Boolean)
              return (
                <tr key={c.code} className="h-row border-b border-line last:border-0">
                  <td className="px-card py-2.5">
                    <span className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-pill bg-subtle text-caption font-semibold">{c.symbol.length <= 2 ? c.symbol : c.code.slice(0, 2)}</span>
                      <span className="min-w-0">
                        <span className="block text-body-strong">{c.code}</span>
                        <span className="block text-caption text-muted">{c.name} · {c.type}</span>
                      </span>
                    </span>
                  </td>
                  <td className="px-3">
                    <span className="flex flex-wrap gap-1">
                      {c.networks.map((n) => <span key={n} className="rounded-sm bg-subtle px-1.5 py-0.5 text-caption text-secondary">{n}</span>)}
                    </span>
                  </td>
                  <td className="px-3 text-right tabular">{formatNumber(c.wallets)}</td>
                  {CAPABILITIES.map((cap) => (
                    <td key={cap.key} className="px-3">
                      <span className="flex justify-center">
                        <Switch checked={c.caps[cap.key]} label={`${c.code} ${cap.label}`}
                          disabled={cap.key !== "hold" && !c.caps.hold}
                          onChange={(on) => toggle(c, cap, on)} />
                      </span>
                    </td>
                  ))}
                  <td className="px-card"><StatusBadge status={live ? "Active" : "Disabled"} tone={live ? "success" : "neutral"} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      )}

      {confirm && (
        <ConfirmModal
          open
          onClose={() => setConfirm(null)}
          tone="danger"
          icon={confirm.cap.key === "hold" ? Coins : Repeat}
          title={`Turn off ${confirm.c.code} ${confirm.cap.label.toLowerCase()}?`}
          description={`${confirm.c.wallets} users have a ${confirm.c.code} wallet.`}
          impact={confirm.cap.key === "hold"
            ? ["All other features of this currency are turned off too", "Existing balances stay, users can't add more", "Users see it as unavailable in the app"]
            : [`Users can't ${confirm.cap.label.toLowerCase()} ${confirm.c.code} until it's on again`, "Requests already in progress still complete"]}
          reasons={[{ value: "Provider outage", label: "Provider outage" }, { value: "Compliance", label: "Compliance / regulator" }, { value: "Liquidity", label: "Low liquidity" }]}
          confirmLabel="Turn off"
          onConfirm={async () => {
            await new Promise((r) => setTimeout(r, 400)) // TODO: API
            if (confirm.cap.key === "hold") CAPABILITIES.forEach((k) => setCap(confirm.c.code, k.key, false))
            else setCap(confirm.c.code, confirm.cap.key, false)
            toast.success(`${confirm.c.code} ${confirm.cap.label.toLowerCase()} off`)
          }}
        />
      )}
    </>
  )
}

function MarkupModal({ rate, onClose }) {
  const setMarkup = useCurrenciesStore((s) => s.setMarkup)
  const [v, setV] = useState(String(rate.markup))
  const n = Number(v)
  const err = v === "" || n < 0 ? "Enter 0 or more" : n > 5 ? "Max 5%" : null
  const buy = rate.mid * (1 - n / 100)
  return (
    <Modal open onClose={onClose} size="sm" icon={Pencil} title={`Markup · ${rate.pair}`} subtitle={`Mid-market ${fmtRate(rate.mid)} from ${rate.source}`}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button disabled={!!err || n === rate.markup} onClick={() => { setMarkup(rate.pair, n); toast.success("Markup updated", `${rate.pair} · ${n}%`); onClose() }}>Save</Button></>}>
      <div className="flex flex-col gap-stack">
        <Input label="Markup" placeholder="e.g. 0.75" inputMode="decimal" value={v} onChange={(e) => setV(e.target.value.replace(/[^\d.]/g, ""))} error={err}
          icon={() => <span className="text-caption text-muted">%</span>} />
        {!err && (
          <div className="rounded-sm bg-subtle px-4 py-3 text-body">
            User gets <span className="font-medium tabular">{fmtRate(buy)} {rate.quote}</span> for 1 {rate.base}
            <span className="block text-caption text-muted">On $10,000 TizoPay earns about {formatMoney(10000 * n / 100)}</span>
          </div>
        )}
      </div>
    </Modal>
  )
}

function Rates() {
  const rates = useCurrenciesStore((s) => s.rates)
  const [edit, setEdit] = useState(null)
  const [, force] = useState(0)
  useEffect(() => { const t = setInterval(() => force((x) => x + 1), 1000); return () => clearInterval(t) }, [])
  const mobile = useIsMobile()

  if (mobile)
    return (
      <>
        <div className="dt-mobile flex flex-col gap-2.5">
          {rates.map((r) => {
            const up = r.mid > r.prev
            const down = r.mid < r.prev
            return (
              <div key={r.pair} className="flex flex-col gap-3 rounded-card border border-line bg-surface p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block text-body-strong">{r.pair}</span>
                    <span className="block text-caption text-muted">{r.source} · {secsAgo(r.updatedAt)}s ago</span>
                  </span>
                  <span className={cn("inline-flex items-center gap-1 text-body-strong tabular", up && "text-success-text", down && "text-danger-text")}>
                    {up && <ArrowUp className="size-3.5" />}{down && <ArrowDown className="size-3.5" />}{fmtRate(r.mid)}
                  </span>
                </div>
                <dl className="grid grid-cols-3 gap-2 rounded-sm bg-subtle/60 p-3 text-caption">
                  <div><dt className="text-muted">Markup</dt><dd className="text-body tabular">{r.markup}%</dd></div>
                  <div><dt className="text-muted">User rate</dt><dd className="text-body tabular">{fmtRate(r.mid * (1 - r.markup / 100))}</dd></div>
                  <div className="text-right"><dt className="text-muted">Swaps 24h</dt><dd className="text-body tabular">{formatMoney(r.swaps24h)}</dd></div>
                </dl>
                <Button variant="secondary" size="sm" icon={Pencil} className="w-full justify-center" onClick={() => setEdit(r)}>Edit markup</Button>
              </div>
            )
          })}
        </div>
        {edit && <MarkupModal rate={edit} onClose={() => setEdit(null)} />}
      </>
    )

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-body">
          <thead>
            <tr className="h-row-head border-b border-line text-left text-caption text-muted">
              <th className="px-card font-medium">Pair</th>
              <th className="px-3 text-right font-medium">Mid-market</th>
              <th className="px-3 text-right font-medium">Markup</th>
              <th className="px-3 text-right font-medium">User rate</th>
              <th className="px-3 text-right font-medium">Swaps (24h)</th>
              <th className="px-3 font-medium">Source</th>
              <th className="w-24 px-card text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {rates.map((r) => {
              const up = r.mid > r.prev
              const down = r.mid < r.prev
              return (
                <tr key={r.pair} className="h-row border-b border-line last:border-0">
                  <td className="px-card text-body-strong">{r.pair}</td>
                  <td className="px-3 text-right">
                    <span className={cn("inline-flex items-center gap-1 font-medium tabular", up && "text-success-text", down && "text-danger-text")}>
                      {up && <ArrowUp className="size-3.5" />}{down && <ArrowDown className="size-3.5" />}{fmtRate(r.mid)}
                    </span>
                  </td>
                  <td className="px-3 text-right tabular">{r.markup}%</td>
                  <td className="px-3 text-right tabular text-secondary">{fmtRate(r.mid * (1 - r.markup / 100))}</td>
                  <td className="px-3 text-right tabular">{formatMoney(r.swaps24h)}</td>
                  <td className="px-3">
                    <span className="flex flex-col">
                      <span>{r.source}</span>
                      <span className="text-caption text-muted">{secsAgo(r.updatedAt)}s ago</span>
                    </span>
                  </td>
                  <td className="px-card text-right"><Button variant="secondary" size="sm" icon={Pencil} onClick={() => setEdit(r)}>Markup</Button></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {edit && <MarkupModal rate={edit} onClose={() => setEdit(null)} />}
    </>
  )
}

export default function CurrenciesPage() {
  const currencies = useCurrenciesStore((s) => s.currencies)
  const rates = useCurrenciesStore((s) => s.rates)
  const tick = useCurrenciesStore((s) => s.tick)
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") === "rates" ? "rates" : "currencies"
  const [adding, setAdding] = useState(false)

  useEffect(() => { const t = setInterval(tick, TICK_MS); return () => clearInterval(t) }, [tick])

  const live = currencies.filter((c) => Object.values(c.caps).some(Boolean))
  const swaps = rates.reduce((s, r) => s + r.swaps24h, 0)
  const avgMarkup = rates.reduce((s, r) => s + r.markup * r.swaps24h, 0) / swaps

  return (
    <>
      <PageHeader title="Currencies" actions={<Button icon={Plus} onClick={() => setAdding(true)}>Add currency</Button>} />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Live currencies" value={formatNumber(live.length)} icon={Coins} tone="brand"
          meta={<><span className="font-medium text-ink">{live.filter((c) => c.type === "Crypto").length}</span> crypto · <span className="font-medium text-ink">{live.filter((c) => c.type === "Fiat").length}</span> fiat</>} />
        <StatCard label="Swap volume (24h)" value={formatMoney(swaps)} icon={Repeat} tone="info" meta={`${rates.length} currency pairs`} />
        <StatCard label="Avg. markup" value={`${avgMarkup.toFixed(2)}%`} icon={TrendingUp} tone="success" meta={<>≈ <span className="font-medium text-ink">{formatMoney(swaps * avgMarkup / 100)}</span> earned in 24h</>} />
        <StatCard label="Rate feed" value="Live" icon={Radio} tone="success" meta={`Updates every ${TICK_MS / 1000}s · Wise, Binance, Coinbase`} />
      </div>

      <Card flush>
        <Tabs
          value={tab}
          onChange={(v) => setParams(v === "currencies" ? {} : { tab: v }, { replace: true })}
          items={[{ value: "currencies", label: "Currencies", count: currencies.length }, { value: "rates", label: "Exchange rates", count: rates.length }]}
        />
        {tab === "currencies" ? <CurrencyList /> : <Rates />}
      </Card>

      {adding && <AddCurrencyModal onClose={() => setAdding(false)} />}
    </>
  )
}
