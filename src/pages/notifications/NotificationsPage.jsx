import { useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { BellRing, CalendarClock, Lock, MailOpen, Pencil, Plus, Search, Send, XCircle } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import StatCard from "@/components/ui/StatCard"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Textarea from "@/components/ui/Textarea"
import Select from "@/components/ui/Select"
import Tabs from "@/components/ui/Tabs"
import Switch from "@/components/ui/Switch"
import DataTable from "@/components/ui/DataTable"
import StatusBadge from "@/components/ui/StatusBadge"
import Modal, { ModalSection } from "@/components/ui/Modal"
import DetailList from "@/components/ui/DetailList"
import ConfirmModal from "@/components/ui/ConfirmModal"
import ComposeModal from "@/components/notifications/ComposeModal"
import { AUDIENCES, CHANNELS, DEEP_LINKS } from "@/data/notifications.mock"
import { useNotificationsStore } from "@/store/notifications.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatNumber } from "@/utils/format"
import FilterBar from "@/components/ui/FilterBar"

const audienceLabel = (v) => AUDIENCES.find((a) => a.value === v)?.label
const channelLabels = (list) => list.map((c) => CHANNELS.find((x) => x.key === c).label).join(" · ")
const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}%` : "—")

function CampaignModal({ c, onClose }) {
  const update = useNotificationsStore((s) => s.updateCampaign)
  const [cancel, setCancel] = useState(false)
  const s = c.stats
  return (
    <>
      <Modal open onClose={onClose} size="lg" icon={BellRing} title={c.title} subtitle={`${c.id} · by ${c.createdBy}`}
        footer={
          <>
            {["Scheduled", "Draft"].includes(c.status) && <Button variant="danger-soft" icon={XCircle} onClick={() => setCancel(true)}>{c.status === "Draft" ? "Discard draft" : "Cancel"}</Button>}
            <Button variant="secondary" onClick={onClose}>Close</Button>
          </>
        }>
        <div className="flex flex-col gap-section">
          {s && (
            <div className="grid grid-cols-3 gap-3">
              {[["Delivered", s.delivered, pct(s.delivered, c.recipients)], ["Opened", s.opened, pct(s.opened, s.delivered)], ["Clicked", s.clicked, pct(s.clicked, s.opened)]].map(([k, v, p]) => (
                <div key={k} className="flex flex-col gap-1 rounded-sm bg-subtle px-4 py-3">
                  <span className="text-caption text-muted">{k}</span>
                  <span className="text-h3 tabular">{formatNumber(v)}</span>
                  <span className="text-caption text-muted tabular">{p}</span>
                </div>
              ))}
            </div>
          )}
          <ModalSection title="Message">
            <div className="flex flex-col gap-1 rounded-sm border border-line px-4 py-3">
              <p className="text-body-strong">{c.title}</p>
              <p className="text-body text-secondary">{c.body}</p>
            </div>
          </ModalSection>
          <DetailList items={[
            { label: "Status", value: <StatusBadge status={c.status} /> },
            { label: "Channels", value: channelLabels(c.channels) },
            { label: "Audience", value: `${audienceLabel(c.audience)} · ${formatNumber(c.recipients)}` },
            { label: "Opens", value: DEEP_LINKS.find((d) => d.value === c.link)?.label },
            { label: c.status === "Scheduled" ? "Sends at" : "Sent at", value: c.scheduledAt ? formatDate(c.scheduledAt) : "—" },
          ]} />
        </div>
      </Modal>
      <ConfirmModal open={cancel} onClose={() => setCancel(false)} icon={XCircle}
        title={c.status === "Draft" ? "Discard this draft?" : "Cancel this notification?"}
        description={c.status === "Draft" ? "The draft is removed from the list." : "It won't be sent. You can create it again later."}
        confirmLabel={c.status === "Draft" ? "Discard" : "Cancel notification"}
        onConfirm={async () => { update(c.id, { status: "Cancelled" }); toast.success("Cancelled", c.title); onClose() }} />
    </>
  )
}

function Campaigns() {
  const campaigns = useNotificationsStore((s) => s.campaigns)
  const [q, setQ] = useState("")
  const [status, setStatus] = useState("all")
  const [open, setOpen] = useState(null)
  const rows = useMemo(
    () => campaigns.filter((c) => (status === "all" || c.status === status) && `${c.id} ${c.title}`.toLowerCase().includes(q.toLowerCase())),
    [campaigns, status, q],
  )
  const columns = [
    {
      key: "t", header: "Notification",
      render: (c) => (
        <span className="min-w-0">
          <span className="block max-w-80 truncate text-body-strong">{c.title}</span>
          <span className="block text-caption text-muted">{c.id} · {channelLabels(c.channels)}</span>
        </span>
      ),
    },
    { key: "a", header: "Audience", render: (c) => <span className="flex flex-col"><span>{audienceLabel(c.audience)}</span><span className="text-caption text-muted tabular">{formatNumber(c.recipients)} users</span></span> },
    { key: "s", header: "Status", render: (c) => <StatusBadge status={c.status} /> },
    { key: "o", header: "Open rate", align: "right", render: (c) => c.stats ? <span className="font-medium tabular">{pct(c.stats.opened, c.stats.delivered)}</span> : <span className="text-muted">—</span> },
    { key: "d", header: "Sent / scheduled", render: (c) => <span className="text-secondary">{c.scheduledAt ? formatDate(c.scheduledAt) : "—"}</span> },
    { key: "x", header: "", align: "right", render: (c) => <Button variant="secondary" size="sm" onClick={(e) => { e.stopPropagation(); setOpen(c.id) }}>View</Button> },
  ]
  const current = campaigns.find((c) => c.id === open)
  return (
    <>
      <FilterBar>
        <Input icon={Search} placeholder="Search notifications" value={q} onChange={(e) => setQ(e.target.value)} className="w-full sm:w-64" />
        <Select value={status} onChange={setStatus}
          options={[{ value: "all", label: "All status", count: campaigns.length }, ...["Draft", "Scheduled", "Sent", "Cancelled"].map((s) => ({ value: s, label: s, count: campaigns.filter((c) => c.status === s).length }))]} />
        {(q || status !== "all") && <Button variant="ghost" onClick={() => { setQ(""); setStatus("all") }}>Clear filters</Button>}
      </FilterBar>
      <DataTable columns={columns} rows={rows} onRowClick={(c) => setOpen(c.id)} empty={{ icon: BellRing, title: "No notifications", text: "Create one with New notification." }} />
      {current && <CampaignModal c={current} onClose={() => setOpen(null)} />}
    </>
  )
}

function TemplateModal({ t, onClose }) {
  const update = useNotificationsStore((s) => s.updateTemplate)
  const [title, setTitle] = useState(t.title)
  const [body, setBody] = useState(t.body)
  const vars = [...new Set(t.body.match(/{{\w+}}/g) || [])]
  const missing = vars.filter((v) => !body.includes(v))
  return (
    <Modal open onClose={onClose} size="md" icon={Pencil} title={t.event} subtitle="Sent automatically when this happens"
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button disabled={!title.trim() || !body.trim() || missing.length > 0 || (title === t.title && body === t.body)}
          onClick={() => { update(t.id, { title: title.trim(), body: body.trim() }); toast.success("Template saved", t.event); onClose() }}>Save</Button></>}>
      <div className="flex flex-col gap-stack">
        <Input label="Title" placeholder="Notification title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Textarea label="Message" rows={3} placeholder="Message text. Keep the {{variables}}." value={body} onChange={(e) => setBody(e.target.value)} error={missing.length ? `Keep ${missing.join(", ")}` : undefined} />
        <div className="flex flex-wrap items-center gap-2 text-caption text-muted">
          Variables:
          {vars.map((v) => <code key={v} className="rounded-sm bg-subtle px-1.5 py-0.5 font-mono text-ink">{v}</code>)}
        </div>
      </div>
    </Modal>
  )
}

function Templates() {
  const templates = useNotificationsStore((s) => s.templates)
  const update = useNotificationsStore((s) => s.updateTemplate)
  const [edit, setEdit] = useState(null)
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-body">
          <thead>
            <tr className="h-row-head border-b border-line text-left text-caption text-muted">
              <th className="px-card font-medium">Event</th>
              {CHANNELS.map((c) => <th key={c.key} className="px-3 text-center font-medium">{c.label}</th>)}
              <th className="w-24 px-card text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {templates.map((t) => (
              <tr key={t.id} className="h-row border-b border-line last:border-0">
                <td className="px-card py-2.5">
                  <span className="flex items-center gap-2 text-body-strong">{t.event}{t.critical && <Lock className="size-3.5 text-muted" />}</span>
                  <span className="block max-w-md truncate text-caption text-muted">{t.title} · {t.body}</span>
                </td>
                {CHANNELS.map((c) => (
                  <td key={c.key} className="px-3">
                    <span className="flex justify-center">
                      <Switch checked={t.channels[c.key]} label={`${t.event} ${c.label}`}
                        // security messages must keep at least one channel
                        disabled={t.critical && t.channels[c.key] && Object.values(t.channels).filter(Boolean).length === 1}
                        onChange={(on) => { update(t.id, { channels: { ...t.channels, [c.key]: on } }); toast.success(`${c.label} ${on ? "on" : "off"}`, t.event) }} />
                    </span>
                  </td>
                ))}
                <td className="px-card text-right"><Button variant="secondary" size="sm" icon={Pencil} onClick={() => setEdit(t)}>Edit</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="flex items-center gap-1.5 border-t border-line px-card py-3 text-caption text-muted"><Lock className="size-3.5" /> Security messages always keep at least one channel on.</p>
      {edit && <TemplateModal t={edit} onClose={() => setEdit(null)} />}
    </>
  )
}

export default function NotificationsPage() {
  const campaigns = useNotificationsStore((s) => s.campaigns)
  const templates = useNotificationsStore((s) => s.templates)
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") === "templates" ? "templates" : "campaigns"
  const [compose, setCompose] = useState(false)

  const sent = campaigns.filter((c) => c.status === "Sent" && c.stats)
  const delivered = sent.reduce((s, c) => s + c.stats.delivered, 0)
  const opened = sent.reduce((s, c) => s + c.stats.opened, 0)

  return (
    <>
      <PageHeader title="Notifications" actions={<Button icon={Plus} onClick={() => setCompose(true)}>New notification</Button>} />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        <StatCard label="Messages delivered" value={formatNumber(delivered)} icon={Send} tone="brand" meta={<>From <span className="font-medium text-ink">{sent.length}</span> sent campaigns</>} />
        <StatCard label="Avg. open rate" value={pct(opened, delivered)} icon={MailOpen} tone="success" meta="Push, in-app and email" />
        <StatCard label="Scheduled" value={formatNumber(campaigns.filter((c) => c.status === "Scheduled").length)} icon={CalendarClock} tone="info" meta="Waiting to go out" />
        <StatCard label="Push opt-in" value="78.4%" icon={BellRing} tone="warning" meta="Users who allow push" />
      </div>

      <Card flush>
        <Tabs value={tab} onChange={(v) => setParams(v === "campaigns" ? {} : { tab: v }, { replace: true })}
          items={[{ value: "campaigns", label: "Campaigns", count: campaigns.length }, { value: "templates", label: "System messages", count: templates.length }]} />
        {tab === "campaigns" ? <Campaigns /> : <Templates />}
      </Card>

      {compose && <ComposeModal onClose={() => setCompose(false)} />}
    </>
  )
}
