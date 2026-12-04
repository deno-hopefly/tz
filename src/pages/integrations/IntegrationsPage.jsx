import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Activity, AlertTriangle, CheckCircle2, KeyRound, Plug, PlugZap, Plus, RefreshCw, RotateCw, ShieldAlert, Unplug, Webhook, XCircle } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import StatCard from "@/components/ui/StatCard"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Tabs from "@/components/ui/Tabs"
import StatusBadge from "@/components/ui/StatusBadge"
import Checkbox from "@/components/ui/Checkbox"
import Modal, { ModalSection } from "@/components/ui/Modal"
import DetailList, { CopyButton } from "@/components/ui/DetailList"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { INTEGRATION_GROUPS, KEY_SCOPES } from "@/data/integrations.mock"
import { useIntegrationsStore } from "@/store/integrations.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatNumber } from "@/utils/format"
import { cn } from "@/utils/cn"
import { useIsMobile } from "@/hooks/useMediaQuery"

const DOT = { Operational: "bg-success", Degraded: "bg-warning", Down: "bg-danger", "Not connected": "bg-muted" }
const ago = (iso) => {
  if (!iso) return "Never"
  const m = Math.round((Date.now() - new Date(iso)) / 60000)
  return m < 1 ? "just now" : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : formatDate(iso)
}

/* ---------------- Services ---------------- */

function IntegrationModal({ id, onClose }) {
  const it = useIntegrationsStore((s) => s.integrations.find((x) => x.id === id))
  const update = useIntegrationsStore((s) => s.update)
  const [testing, setTesting] = useState(false)
  const [confirm, setConfirm] = useState(null) // disconnect | rotate | live
  const [values, setValues] = useState(() => Object.fromEntries(it.fields.map(([k, v]) => [k, v])))
  const connected = it.status !== "Not connected"

  const test = async () => {
    setTesting(true)
    await new Promise((r) => setTimeout(r, 1100)) // TODO: API - server pings the provider
    setTesting(false)
    if (it.status === "Down") toast.error("Connection failed", it.note || "Provider didn't respond")
    else toast.success("Connection OK", `${it.name} answered in ${it.latency || 350} ms`)
  }
  const connect = () => {
    if (it.fields.some(([k]) => !values[k])) return toast.error("Fill all fields first")
    update(it.id, { status: "Operational", latency: 350, lastEvent: new Date().toISOString(), fields: it.fields.map(([k, , s]) => [k, s ? "••••" : values[k], s]) })
    toast.success("Connected", `${it.name} · ${it.env}`)
  }

  return (
    <>
      <Modal open onClose={onClose} size="lg" icon={Plug} title={it.name} subtitle={`${it.purpose} · ${it.group}`}
        footerStart={connected && <Button variant="danger-soft" icon={Unplug} onClick={() => setConfirm("disconnect")}>Disconnect</Button>}
        footer={<>
          <Button variant="secondary" icon={RefreshCw} loading={testing} disabled={!connected} onClick={test}>Test connection</Button>
          {connected ? <Button variant="secondary" onClick={onClose}>Close</Button> : <Button icon={PlugZap} onClick={connect}>Connect</Button>}
        </>}>
        <div className="flex flex-col gap-section">
          {it.note && (
            <div className={cn("flex gap-3 rounded-sm px-4 py-3 text-body", it.status === "Down" ? "bg-danger-bg text-danger-text" : "bg-warning-bg text-warning-text")}>
              <AlertTriangle className="mt-0.5 size-4 shrink-0" /> {it.note}
            </div>
          )}
          {connected && (
            <div className="grid grid-cols-3 gap-3">
              {[["Status", <StatusBadge key="s" status={it.status} />], ["Latency", `${formatNumber(it.latency)} ms`], ["Error rate (24h)", `${it.errorRate}%`]].map(([k, v]) => (
                <div key={k} className="flex flex-col gap-1 rounded-sm bg-subtle px-4 py-3">
                  <span className="text-caption text-muted">{k}</span>
                  <span className="text-h3 tabular">{v}</span>
                </div>
              ))}
            </div>
          )}
          <ModalSection title="Environment">
            <div className="flex items-center gap-3 rounded-sm border border-line p-4">
              <div className="min-w-0 flex-1">
                <p className="text-body-strong">{it.env === "Live" ? "Live — real money and real users" : "Sandbox — test data only"}</p>
                <p className="text-caption text-muted">Switching to live needs keys from the provider's live dashboard.</p>
              </div>
              <div className="flex rounded-sm bg-subtle p-0.5">
                {["Sandbox", "Live"].map((e) => (
                  <button key={e} onClick={() => e !== it.env && (e === "Live" ? setConfirm("live") : (update(it.id, { env: e }), toast.info("Switched to sandbox", it.name)))}
                    className={cn("h-7 rounded-sm px-3 text-caption font-medium", it.env === e ? "bg-surface text-ink shadow-float" : "text-muted hover:text-ink")}>{e}</button>
                ))}
              </div>
            </div>
          </ModalSection>
          <ModalSection title="Credentials">
            {connected ? (
              <>
                <DetailList items={it.fields.map(([k, v, secret]) => ({ label: k, value: secret ? <span className="font-mono">••••••••••••</span> : v, mono: !secret }))} />
                <Button variant="secondary" size="sm" icon={RotateCw} className="self-start" onClick={() => setConfirm("rotate")}>Rotate secrets</Button>
              </>
            ) : (
              <div className="flex flex-col gap-stack">
                {it.fields.map(([k, , secret]) => (
                  <Input key={k} label={k} type={secret ? "password" : "text"} placeholder={`Enter ${k.toLowerCase()}`} value={values[k]} onChange={(e) => setValues((v) => ({ ...v, [k]: e.target.value }))} />
                ))}
                <p className="text-caption text-muted">Secrets are encrypted on the server and never shown again after saving.</p>
              </div>
            )}
          </ModalSection>
          {connected && <DetailList items={[{ label: "Calls (24h)", value: formatNumber(it.calls24h) }, { label: "Last event", value: ago(it.lastEvent) }]} />}
        </div>
      </Modal>

      <ConfirmModal open={confirm === "disconnect"} onClose={() => setConfirm(null)} icon={Unplug}
        title={`Disconnect ${it.name}?`} description={`TizoPay stops talking to ${it.name}.`}
        impact={[`${it.purpose} stops working for all users`, "Saved credentials are deleted"]}
        reasons={[{ value: "Switching provider", label: "Switching provider" }, { value: "Security incident", label: "Security incident" }, { value: "Contract ended", label: "Contract ended" }]}
        confirmLabel="Disconnect"
        onConfirm={async () => { update(it.id, { status: "Not connected", note: undefined, latency: 0, errorRate: 0, calls24h: 0, fields: it.fields.map(([k, , s]) => [k, "", s]) }); toast.success("Disconnected", it.name); onClose() }} />
      <ConfirmModal open={confirm === "rotate"} onClose={() => setConfirm(null)} tone="info" icon={RotateCw}
        title="Rotate secrets?" description="New keys are created at the provider and saved. The old ones stop working in 10 minutes."
        reasons={[{ value: "Scheduled rotation", label: "Scheduled rotation (90 days)" }, { value: "Possible leak", label: "Possible leak" }, { value: "Staff left", label: "Staff with access left" }]}
        confirmLabel="Rotate"
        onConfirm={async () => { await new Promise((r) => setTimeout(r, 600)); toast.success("Secrets rotated", it.name) }} />
      <ConfirmModal open={confirm === "live"} onClose={() => setConfirm(null)} icon={ShieldAlert}
        title={`Switch ${it.name} to live?`} description="Real money and real user data will flow through this connection."
        impact={["Make sure live keys are entered", "Test connection right after switching"]}
        reasons={[{ value: "Go-live approved", label: "Go-live approved" }]}
        confirmLabel="Go live"
        onConfirm={async () => { update(it.id, { env: "Live" }); toast.success("Now live", it.name) }} />
    </>
  )
}

function Services() {
  const integrations = useIntegrationsStore((s) => s.integrations)
  const [open, setOpen] = useState(null)
  return (
    <div className="dt-mobile flex flex-col gap-section p-card max-md:gap-5 max-md:px-0 max-md:pt-4 max-md:pb-0">
      {INTEGRATION_GROUPS.map((g) => (
        <div key={g} className="flex flex-col gap-3">
          <p className="text-overline uppercase text-muted">{g}</p>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {integrations.filter((i) => i.group === g).map((i) => (
              <button key={i.id} onClick={() => setOpen(i.id)}
                className={cn("flex items-start gap-3 rounded-card border bg-surface p-4 text-left transition-colors hover:bg-subtle",
                  i.status === "Down" ? "border-danger" : i.status === "Degraded" ? "border-warning" : "border-line")}>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle text-body-strong">{i.name[0]}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-body-strong">{i.name}{i.env === "Sandbox" && i.status !== "Not connected" && <StatusBadge status="Sandbox" tone="warning" />}</span>
                  <span className="block truncate text-caption text-muted">{i.purpose}</span>
                  <span className="mt-2 flex items-center gap-2 text-caption text-secondary">
                    <span className={cn("size-2 rounded-pill", DOT[i.status])} />
                    {i.status}
                    {i.status !== "Not connected" && <span className="text-muted tabular">· {i.latency ? `${formatNumber(i.latency)} ms` : "—"} · {ago(i.lastEvent)}</span>}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
      {open && <IntegrationModal id={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

/* ---------------- Webhooks ---------------- */

function Webhooks() {
  const webhooks = useIntegrationsStore((s) => s.webhooks)
  const updateWebhook = useIntegrationsStore((s) => s.updateWebhook)
  const [busy, setBusy] = useState(null)
  const retry = async (w) => {
    setBusy(w.id)
    await new Promise((r) => setTimeout(r, 1000)) // TODO: API - replay failed deliveries
    setBusy(null)
    const ok = Math.ceil(w.failed * 0.9)
    updateWebhook(w.id, { failed: w.failed - ok, delivered24h: w.delivered24h + ok, success: Math.min(100, +(w.success + 7.5).toFixed(1)) })
    toast.success("Replayed", `${ok} of ${w.failed} events delivered`)
  }
  const mobile = useIsMobile()
  if (mobile)
    return (
      <div className="dt-mobile flex flex-col gap-2.5 pt-4">
        {webhooks.map((w) => (
          <div key={w.id} className="flex flex-col gap-3 rounded-card border border-line bg-surface p-3.5">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle text-secondary"><Webhook className="size-5" strokeWidth={1.75} /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-body-strong">{w.source}</span>
                <span className="flex min-w-0 items-center gap-1 font-mono text-caption text-muted"><span className="truncate">{w.url}</span> <CopyButton value={w.url} /></span>
              </span>
              <span className={cn("shrink-0 text-right", w.success < 95 ? "text-danger-text" : "text-success-text")}>
                <span className="block text-body-strong tabular">{w.success}%</span>
                <span className="block text-caption text-muted">success</span>
              </span>
            </div>
            <span className="flex flex-wrap gap-1">{w.events.map((e) => <span key={e} className="rounded-sm bg-subtle px-1.5 py-0.5 font-mono text-caption text-secondary">{e}</span>)}</span>
            <dl className="grid grid-cols-3 gap-2 rounded-sm bg-subtle/60 p-3 text-body">
              <div><dt className="text-caption text-muted">Delivered</dt><dd className="tabular">{formatNumber(w.delivered24h)}</dd></div>
              <div><dt className="text-caption text-muted">Failed</dt><dd className={cn("tabular", w.failed > 0 && "text-danger-text")}>{w.failed}</dd></div>
              <div><dt className="text-caption text-muted">Last event</dt><dd className="whitespace-nowrap">{ago(w.lastAt)}</dd></div>
            </dl>
            {w.failed > 0 && <Button variant="secondary" icon={RotateCw} className="w-full justify-center" loading={busy === w.id} onClick={() => retry(w)}>Replay failed</Button>}
          </div>
        ))}
      </div>
    )
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-body">
        <thead>
          <tr className="h-row-head border-b border-line text-left text-caption text-muted">
            <th className="px-card font-medium">Source</th>
            <th className="px-3 font-medium">Events</th>
            <th className="px-3 text-right font-medium">Delivered (24h)</th>
            <th className="px-3 text-right font-medium">Success</th>
            <th className="px-3 font-medium">Last event</th>
            <th className="px-card text-right font-medium">Action</th>
          </tr>
        </thead>
        <tbody>
          {webhooks.map((w) => (
            <tr key={w.id} className="h-row border-b border-line last:border-0">
              <td className="px-card py-2.5">
                <span className="block text-body-strong">{w.source}</span>
                <span className="flex items-center gap-1 font-mono text-caption text-muted">{w.url} <CopyButton value={w.url} /></span>
              </td>
              <td className="px-3"><span className="flex flex-wrap gap-1">{w.events.map((e) => <span key={e} className="rounded-sm bg-subtle px-1.5 py-0.5 font-mono text-caption text-secondary">{e}</span>)}</span></td>
              <td className="px-3 text-right tabular">{formatNumber(w.delivered24h)}</td>
              <td className="px-3 text-right">
                <span className={cn("flex flex-col items-end", w.success < 95 && "text-danger-text")}>
                  <span className="font-medium tabular">{w.success}%</span>
                  {w.failed > 0 && <span className="text-caption tabular">{w.failed} failed</span>}
                </span>
              </td>
              <td className="px-3 text-secondary">{ago(w.lastAt)}</td>
              <td className="px-card text-right">{w.failed > 0 && <Button variant="secondary" size="sm" icon={RotateCw} loading={busy === w.id} onClick={() => retry(w)}>Replay failed</Button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ---------------- API keys ---------------- */

function NewKeyModal({ onClose }) {
  const addKey = useIntegrationsStore((s) => s.addKey)
  const me = useAuthStore((s) => s.user?.name)
  const [name, setName] = useState("")
  const [scopes, setScopes] = useState(["read:transactions"])
  const [secret, setSecret] = useState(null)

  const create = () => {
    const raw = `tzp_live_${Array.from(crypto.getRandomValues(new Uint8Array(18)), (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 32)}`
    addKey({ id: `key-${Date.now()}`, name: name.trim(), prefix: raw.slice(0, 14), scopes, createdAt: new Date().toISOString(), lastUsed: null, createdBy: me, status: "Active" })
    setSecret(raw)
  }

  return (
    <Modal open onClose={onClose} size="md" icon={KeyRound} title={secret ? "Copy your key now" : "New API key"}
      footer={secret ? <Button onClick={onClose}>I've copied it</Button> : <><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!name.trim() || !scopes.length} onClick={create}>Create key</Button></>}>
      {secret ? (
        <div className="flex flex-col gap-stack">
          <div className="flex items-center gap-2 rounded-sm border border-line bg-subtle px-4 py-3">
            <span className="min-w-0 flex-1 break-all font-mono text-body">{secret}</span>
            <CopyButton value={secret} />
          </div>
          <div className="flex gap-3 rounded-sm bg-warning-bg px-4 py-3 text-body text-warning-text">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" /> This is the only time the full key is shown. Store it in a secrets manager, never in code or chat.
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-stack">
          <Input label="Name" placeholder="What uses this key?" value={name} onChange={(e) => setName(e.target.value)} />
          <div className="flex flex-col gap-label">
            <span className="text-body-strong">Permissions</span>
            {KEY_SCOPES.map((s) => (
              <label key={s} className="flex items-center gap-3 text-body">
                <Checkbox checked={scopes.includes(s)} label={s} onChange={(on) => setScopes((x) => (on ? [...x, s] : x.filter((y) => y !== s)))} />
                <span className="font-mono text-caption">{s}</span>
                {s.startsWith("write") && <StatusBadge status="Can move money" tone="danger" />}
              </label>
            ))}
          </div>
        </div>
      )}
    </Modal>
  )
}

function ApiKeys() {
  const keys = useIntegrationsStore((s) => s.keys)
  const updateKey = useIntegrationsStore((s) => s.updateKey)
  const [creating, setCreating] = useState(false)
  const [revoke, setRevoke] = useState(null)
  return (
    <>
      <div className="dt-mobile flex items-center gap-3 p-card max-md:px-0 max-md:pt-4">
        <span className="min-w-0 text-caption text-muted">Keys let our apps and partners call the TizoPay API.</span>
        <Button icon={Plus} className="ml-auto shrink-0" onClick={() => setCreating(true)}>New key</Button>
      </div>
      <div className="divide-y divide-line border-t border-line max-md:flex max-md:flex-col max-md:gap-2.5 max-md:divide-y-0 max-md:border-0">
        {keys.map((k) => (
          <div key={k.id} className={cn("flex flex-wrap items-center gap-4 px-card py-3 max-md:gap-3 max-md:rounded-card max-md:border max-md:border-line max-md:bg-surface max-md:p-3.5 max-md:[&>button]:w-full max-md:[&>button]:justify-center", k.status === "Revoked" && "opacity-60")}>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle text-secondary"><KeyRound className="size-5" strokeWidth={1.75} /></span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-body-strong">{k.name} <StatusBadge status={k.status} /></span>
              <span className="block truncate text-caption text-muted"><span className="font-mono">{k.prefix}••••</span> · {k.scopes.join(", ")}</span>
              <span className="block text-caption text-muted">Created {formatDate(k.createdAt)} by {k.createdBy} · last used {ago(k.lastUsed)}</span>
            </span>
            {k.status === "Active" && <Button variant="danger-soft" size="sm" icon={XCircle} onClick={() => setRevoke(k)}>Revoke</Button>}
          </div>
        ))}
      </div>
      {creating && <NewKeyModal onClose={() => setCreating(false)} />}
      <ConfirmModal open={!!revoke} onClose={() => setRevoke(null)} icon={XCircle} title={`Revoke "${revoke?.name}"?`}
        description="Anything using this key stops working immediately. This can't be undone."
        impact={revoke?.scopes.includes("app") ? ["The TizoPay app uses this key — users will be logged out until a new app config ships"] : ["Calls with this key get 401 Unauthorized"]}
        reasons={[{ value: "No longer used", label: "No longer used" }, { value: "Possible leak", label: "Possible leak" }, { value: "Partner offboarded", label: "Partner offboarded" }]}
        confirmLabel="Revoke key"
        onConfirm={async () => { updateKey(revoke.id, { status: "Revoked" }); toast.success("Key revoked", revoke.name) }} />
    </>
  )
}

export default function IntegrationsPage() {
  const integrations = useIntegrationsStore((s) => s.integrations)
  const webhooks = useIntegrationsStore((s) => s.webhooks)
  const keys = useIntegrationsStore((s) => s.keys)
  const [params, setParams] = useSearchParams()
  const tab = ["webhooks", "keys"].includes(params.get("tab")) ? params.get("tab") : "services"

  const connected = integrations.filter((i) => i.status !== "Not connected")
  const issues = connected.filter((i) => ["Degraded", "Down"].includes(i.status))
  const failed = webhooks.reduce((s, w) => s + w.failed, 0)

  return (
    <>
      <PageHeader title="Integrations" />
      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Connected" value={`${connected.length} / ${integrations.length}`} icon={Plug} tone="brand" meta="Third-party services" />
        <StatCard label="Having issues" value={formatNumber(issues.length)} icon={issues.length ? AlertTriangle : CheckCircle2} tone={issues.length ? "danger" : "success"}
          meta={issues.length ? issues.map((i) => i.name).join(", ") : "Everything operational"} />
        <StatCard label="API calls (24h)" value={formatNumber(connected.reduce((s, i) => s + i.calls24h, 0))} icon={Activity} tone="info" meta="Outgoing to providers" />
        <StatCard label="Failed webhooks" value={formatNumber(failed)} icon={Webhook} tone={failed ? "warning" : "success"} meta="Last 24h, can be replayed" />
      </div>
      <Card flush>
        <Tabs value={tab} onChange={(v) => setParams(v === "services" ? {} : { tab: v }, { replace: true })}
          items={[
            { value: "services", label: "Services", count: integrations.length },
            { value: "webhooks", label: "Webhooks", count: webhooks.length },
            { value: "keys", label: "API keys", count: keys.filter((k) => k.status === "Active").length },
          ]} />
        {tab === "services" ? <Services /> : tab === "webhooks" ? <Webhooks /> : <ApiKeys />}
      </Card>
    </>
  )
}
