import { useState } from "react"
import { Bell, Send } from "lucide-react"
import Modal from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Textarea from "@/components/ui/Textarea"
import Select from "@/components/ui/Select"
import Checkbox from "@/components/ui/Checkbox"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { AUDIENCES, CHANNELS, DEEP_LINKS } from "@/data/notifications.mock"
import { useNotificationsStore } from "@/store/notifications.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatNumber } from "@/utils/format"
import { cn } from "@/utils/cn"

const TITLE_MAX = 50
const BODY_MAX = 160 // SMS length; push shows ~120

/** Phone-style preview of the push. */
function PushPreview({ title, body }) {
  return (
    <div className="flex flex-col gap-3 rounded-card bg-sidebar p-4">
      <p className="text-center text-caption text-white/50 tabular">09:41</p>
      <div className="flex gap-3 rounded-sm bg-white/10 p-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-brand text-caption font-bold text-white">T</span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-caption font-semibold text-white">{title || "Notification title"}</p>
            <span className="shrink-0 text-caption text-white/50">now</span>
          </div>
          <p className="line-clamp-3 text-caption text-white/80">{body || "Your message shows here."}</p>
        </div>
      </div>
    </div>
  )
}

export default function ComposeModal({ onClose }) {
  const add = useNotificationsStore((s) => s.addCampaign)
  const me = useAuthStore((s) => s.user?.name)
  const [channels, setChannels] = useState(["push", "inapp"])
  const [audience, setAudience] = useState("all")
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [link, setLink] = useState("home")
  const [when, setWhen] = useState("now")
  const [at, setAt] = useState("")
  const [confirm, setConfirm] = useState(false)

  const size = AUDIENCES.find((a) => a.value === audience).size
  const errors = {
    channels: !channels.length && "Pick at least one channel",
    title: title.length > TITLE_MAX && `Max ${TITLE_MAX} characters`,
    body: body.length > BODY_MAX && `Max ${BODY_MAX} characters`,
    at: when === "later" && (!at || new Date(at) <= new Date()) && "Pick a time in the future",
  }
  const valid = title.trim() && body.trim() && !Object.values(errors).some(Boolean)

  const save = (status) => {
    add({
      id: `NTF-${5200 + Math.floor(Math.random() * 800)}`, title: title.trim(), body: body.trim(), channels, audience, link,
      status, recipients: size, createdBy: me, scheduledAt: status === "Draft" ? null : status === "Scheduled" ? new Date(at).toISOString() : new Date().toISOString(),
      stats: status === "Sent" ? { delivered: Math.round(size * 0.96), opened: 0, clicked: 0 } : null,
    })
    toast.success(status === "Draft" ? "Draft saved" : status === "Scheduled" ? "Notification scheduled" : "Notification sent", `${formatNumber(size)} users · ${channels.join(", ")}`)
    onClose()
  }

  return (
    <>
      <Modal
        open
        onClose={onClose}
        size="xl"
        icon={Bell}
        title="New notification"
        footerStart={<Button variant="ghost" disabled={!title.trim()} onClick={() => save("Draft")}>Save draft</Button>}
        footer={
          <>
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button icon={Send} disabled={!valid} onClick={() => (when === "now" ? setConfirm(true) : save("Scheduled"))}>{when === "now" ? "Send now" : "Schedule"}</Button>
          </>
        }
      >
        <div className="grid gap-section lg:grid-cols-5">
          <div className="flex flex-col gap-stack lg:col-span-3">
            <div className="flex flex-col gap-label">
              <span className="text-body-strong">Channels</span>
              <div className="flex flex-wrap gap-2">
                {CHANNELS.map((c) => {
                  const on = channels.includes(c.key)
                  return (
                    <label key={c.key} className={cn("flex h-control cursor-pointer items-center gap-2 rounded-sm border px-3 text-body", on ? "border-ink" : "border-line")}>
                      <Checkbox checked={on} label={c.label} onChange={(v) => setChannels((x) => (v ? [...x, c.key] : x.filter((k) => k !== c.key)))} />
                      {c.label}
                    </label>
                  )
                })}
              </div>
              {errors.channels && <span className="text-caption text-danger-text">{errors.channels}</span>}
            </div>

            <div className="grid gap-stack sm:grid-cols-2">
              <Select label="Audience" className="w-full" value={audience} onChange={setAudience}
                options={AUDIENCES.map((a) => ({ value: a.value, label: a.label, count: formatNumber(a.size) }))} />
              <Select label="Opens in app" className="w-full" value={link} onChange={setLink} options={DEEP_LINKS} />
            </div>

            <div className="flex flex-col gap-1">
              <Input label="Title" placeholder="Short and clear" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} />
              <span className="text-right text-caption text-muted tabular">{title.length}/{TITLE_MAX}</span>
            </div>
            <div className="flex flex-col gap-1">
              <Textarea label="Message" rows={3} placeholder="What should users know or do?" value={body} onChange={(e) => setBody(e.target.value)} error={errors.body} />
              <span className="text-right text-caption text-muted tabular">{body.length}/{BODY_MAX}</span>
            </div>

            <div className="flex flex-col gap-label">
              <span className="text-body-strong">When</span>
              <div className="flex flex-wrap items-start gap-2">
                {[["now", "Send now"], ["later", "Schedule"]].map(([v, l]) => (
                  <button key={v} type="button" onClick={() => setWhen(v)}
                    className={cn("h-control rounded-sm border px-4 text-body", when === v ? "border-ink font-medium" : "border-line text-secondary")}>{l}</button>
                ))}
                {when === "later" && <Input type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} error={at && errors.at} className="w-56" />}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-stack lg:col-span-2">
            <span className="text-body-strong">Preview</span>
            <PushPreview title={title} body={body} />
            <div className="rounded-sm bg-subtle px-4 py-3 text-body">
              Goes to <span className="font-medium tabular">{formatNumber(size)}</span> users
              <span className="block text-caption text-muted">Users who turned off marketing messages are skipped automatically.</span>
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmModal
        open={confirm}
        onClose={() => setConfirm(false)}
        tone="info"
        icon={Send}
        title={`Send to ${formatNumber(size)} users now?`}
        description={`"${title}"`}
        impact={[`Channels: ${channels.map((c) => CHANNELS.find((x) => x.key === c).label).join(", ")}`, "This can't be unsent", channels.includes("sms") ? `SMS cost ≈ $${formatNumber(Math.round(size * 0.02))}` : "No SMS cost"]}
        reasons={[{ value: "Marketing campaign", label: "Marketing campaign" }, { value: "Service update", label: "Service update" }, { value: "Incident", label: "Incident notice" }]}
        confirmLabel="Send now"
        onConfirm={async () => { await new Promise((r) => setTimeout(r, 600)); save("Sent") }}
      />
    </>
  )
}
