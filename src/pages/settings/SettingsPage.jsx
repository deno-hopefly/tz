import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { AlertTriangle, Bell, Construction, Gauge, Lock, Settings2 } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Textarea from "@/components/ui/Textarea"
import Select from "@/components/ui/Select"
import Switch from "@/components/ui/Switch"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { useSettingsStore } from "@/store/settings.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatDate } from "@/utils/format"
import { cn } from "@/utils/cn"

const SECTIONS = [
  { key: "general", label: "General", icon: Settings2 },
  { key: "security", label: "Security", icon: Lock },
  { key: "limits", label: "Limits & approvals", icon: Gauge },
  { key: "notifications", label: "Admin alerts", icon: Bell },
  { key: "maintenance", label: "Maintenance", icon: Construction },
]

/** One setting: label + hint on the left, control on the right. */
const Row = ({ label, hint, children, stack }) => (
  <div className={cn("flex gap-4 border-b border-line px-card py-4 last:border-0 max-md:px-4", stack ? "flex-col" : "flex-col sm:flex-row sm:items-center")}>
    <div className="min-w-0 flex-1">
      <p className="text-body-strong">{label}</p>
      {hint && <p className="text-caption text-muted">{hint}</p>}
    </div>
    <div className={cn(stack ? "w-full" : "w-full sm:w-72 sm:shrink-0 sm:flex sm:justify-end")}>{children}</div>
  </div>
)
const Group = ({ title, children }) => (
  <div className="flex flex-col">
    <p className="border-b border-line bg-subtle px-card py-2 max-md:px-4 text-overline uppercase text-muted">{title}</p>
    {children}
  </div>
)

const num = (v) => v.replace(/[^\d.]/g, "")
const money = { icon: () => <span className="text-body text-muted">$</span>, inputMode: "decimal", placeholder: "0.00" }

function validate(key, v) {
  const e = {}
  const pos = (k, label) => { if (!v[k] || Number(v[k]) <= 0) e[k] = `${label} must be greater than 0` }
  if (key === "general") {
    if (!v.platformName.trim()) e.platformName = "Required"
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.supportEmail)) e.supportEmail = "Enter a valid email"
  }
  if (key === "security") {
    pos("sessionTimeout", "Timeout"); pos("maxLoginAttempts", "Attempts"); pos("passwordExpiry", "Expiry")
    if (v.ipAllowlist && !v.allowedIps.trim()) e.allowedIps = "Add at least one IP or range"
  }
  if (key === "limits") {
    ["dualApprovalLimit", "dailyWithdrawal", "minWithdrawal", "kycRequiredAbove", "maxCardsPerUser"].forEach((k) => pos(k, "Value"))
    if (!e.minWithdrawal && Number(v.minWithdrawal) >= Number(v.dailyWithdrawal)) e.minWithdrawal = "Must be lower than the daily limit"
    if (Number(v.autoApproveBelow) >= Number(v.dualApprovalLimit)) e.autoApproveBelow = "Must be lower than the 2-approval limit"
  }
  if (key === "notifications") {
    if (v.slackAlerts && !/^https:\/\/hooks\.slack\.com\//.test(v.slackWebhook)) e.slackWebhook = "Enter a Slack webhook URL"
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.alertEmail)) e.alertEmail = "Enter a valid email"
  }
  if (key === "maintenance") {
    if (v.enabled && !v.message.trim()) e.message = "Users need to see a message"
    if (!/^\d+\.\d+\.\d+$/.test(v.minAppVersion)) e.minAppVersion = "Use the format 2.4.0"
  }
  return e
}

function Fields({ section, v, set, e }) {
  const text = (k, props = {}) => <Input className="w-full" value={v[k]} onChange={(x) => set(k, props.inputMode ? num(x.target.value) : x.target.value)} error={e[k]} {...props} />
  const sw = (k, label) => <Switch checked={v[k]} onChange={(x) => set(k, x)} label={label} />

  if (section === "general") return (
    <>
      <Group title="Platform">
        <Row label="Platform name" hint="Shown in emails and the admin panel">{text("platformName", { placeholder: "e.g. TizoPay" })}</Row>
        <Row label="Base currency" hint="Reports and dashboards use this currency">
          <Select className="w-full" value={v.baseCurrency} onChange={(x) => set("baseCurrency", x)} options={["USD", "EUR", "AED", "INR"].map((c) => ({ value: c, label: c }))} />
        </Row>
        <Row label="Timezone" hint="Used for daily limits and reports">
          <Select className="w-full" value={v.timezone} onChange={(x) => set("timezone", x)}
            options={["Asia/Dubai", "Asia/Kolkata", "Europe/London", "UTC"].map((c) => ({ value: c, label: c }))} />
        </Row>
        <Row label="Date format">
          <Select className="w-full" value={v.dateFormat} onChange={(x) => set("dateFormat", x)}
            options={["DD MMM YYYY", "DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"].map((c) => ({ value: c, label: c }))} />
        </Row>
      </Group>
      <Group title="Support contact">
        <Row label="Support email" hint="Users see this in the app's Help screen">{text("supportEmail", { placeholder: "support@tizopay.com" })}</Row>
        <Row label="Support phone">{text("supportPhone", { placeholder: "+971 4 000 0000" })}</Row>
      </Group>
    </>
  )

  if (section === "security") return (
    <>
      <Group title="Admin sign-in">
        <Row label="Require 2FA for all admins" hint="Admins without 2FA must set it up on next login">{sw("require2FA", "Require 2FA")}</Row>
        <Row label="Session timeout" hint="Sign out after this many minutes of no activity">{text("sessionTimeout", { inputMode: "numeric", placeholder: "e.g. 30" })}</Row>
        <Row label="Max failed login attempts" hint="The account locks for 30 minutes after this">{text("maxLoginAttempts", { inputMode: "numeric", placeholder: "e.g. 5" })}</Row>
        <Row label="Password expiry (days)" hint="Admins must change their password after this">{text("passwordExpiry", { inputMode: "numeric", placeholder: "e.g. 90" })}</Row>
      </Group>
      <Group title="Network">
        <Row label="IP allowlist" hint="Only allow admin logins from these IPs">{sw("ipAllowlist", "IP allowlist")}</Row>
        {v.ipAllowlist && (
          <Row stack label="Allowed IPs" hint="One IP or CIDR range per line">
            <Textarea rows={3} placeholder={"203.0.113.10\n198.51.100.0/24"} value={v.allowedIps} onChange={(x) => set("allowedIps", x.target.value)} error={e.allowedIps} />
          </Row>
        )}
      </Group>
    </>
  )

  if (section === "limits") return (
    <>
      <Group title="Withdrawals">
        <Row label="Needs 2 approvals from" hint="Withdrawals at or above this need a second admin">{text("dualApprovalLimit", money)}</Row>
        <Row label="Auto-approve below" hint="Low-risk withdrawals under this skip manual review">{text("autoApproveBelow", money)}</Row>
        <Row label="Daily limit per user">{text("dailyWithdrawal", money)}</Row>
        <Row label="Minimum withdrawal">{text("minWithdrawal", money)}</Row>
      </Group>
      <Group title="Users & cards">
        <Row label="KYC required above" hint="Users must finish KYC to hold or send more than this">{text("kycRequiredAbove", money)}</Row>
        <Row label="Max cards per user" hint="Virtual and physical together">{text("maxCardsPerUser", { inputMode: "numeric", placeholder: "e.g. 5" })}</Row>
      </Group>
    </>
  )

  if (section === "notifications") return (
    <>
      <Group title="Email alerts">
        <Row label="Alert email" hint="Where admin alerts are sent">{text("alertEmail", { placeholder: "alerts@tizopay.com" })}</Row>
        <Row label="New withdrawal needs approval">{sw("emailNewWithdrawal", "New withdrawal")}</Row>
        <Row label="High-risk activity" hint="Large or unusual transactions, blocked logins">{sw("emailHighRisk", "High risk")}</Row>
        <Row label="KYC backlog" hint="When more than 20 KYC requests are waiting">{sw("emailKycBacklog", "KYC backlog")}</Row>
        <Row label="Daily summary" hint="Volume, signups and open items at 09:00">{sw("dailySummary", "Daily summary")}</Row>
      </Group>
      <Group title="Slack">
        <Row label="Send alerts to Slack">{sw("slackAlerts", "Slack alerts")}</Row>
        {v.slackAlerts && <Row label="Webhook URL">{text("slackWebhook", { placeholder: "https://hooks.slack.com/…" })}</Row>}
      </Group>
    </>
  )

  return (
    <>
      {v.enabled && (
        <div className="flex gap-3 border-b border-line bg-danger-bg px-card py-3 text-body text-danger-text">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" /> Maintenance mode is on. Users can't use the app right now.
        </div>
      )}
      <Group title="Maintenance mode">
        <Row label="Maintenance mode" hint="Users see the message below instead of the app">{sw("enabled", "Maintenance mode")}</Row>
        <Row stack label="Message to users"><Textarea rows={2} placeholder="e.g. We're upgrading TizoPay. Back by 10:00 GST." value={v.message} onChange={(x) => set("message", x.target.value)} error={e.message} /></Row>
        <Row label="Keep withdrawals open" hint="Let users take money out during maintenance">{sw("allowWithdrawals", "Withdrawals")}</Row>
        <Row label="Keep cards working" hint="Card payments keep working during maintenance">{sw("allowCards", "Cards")}</Row>
      </Group>
      <Group title="App version">
        <Row label="Minimum app version" hint="Older apps are asked to update">{text("minAppVersion", { placeholder: "e.g. 2.4.0" })}</Row>
        <Row label="Force update" hint="Older apps can't be used until updated">{sw("forceUpdate", "Force update")}</Row>
      </Group>
    </>
  )
}

export default function SettingsPage() {
  const settings = useSettingsStore((s) => s.settings)
  const updatedAt = useSettingsStore((s) => s.updatedAt)
  const saveSection = useSettingsStore((s) => s.saveSection)
  const me = useAuthStore((s) => s.user?.name)
  const [params, setParams] = useSearchParams()
  const section = SECTIONS.some((s) => s.key === params.get("section")) ? params.get("section") : "general"
  const [draft, setDraft] = useState(settings[section])
  const [touched, setTouched] = useState(false)
  const [confirm, setConfirm] = useState(false)

  useEffect(() => { setDraft(settings[section]); setTouched(false) }, [section, settings])

  const dirty = JSON.stringify(draft) !== JSON.stringify(settings[section])
  const errors = touched ? validate(section, draft) : {}
  const meta = SECTIONS.find((s) => s.key === section)
  const upd = updatedAt[section]

  const go = (key) => {
    if (dirty && !window.confirm("Discard unsaved changes?")) return
    setParams(key === "general" ? {} : { section: key }, { replace: true })
  }
  const doSave = async () => {
    await new Promise((r) => setTimeout(r, 400)) // TODO: API (+ audit log)
    saveSection(section, draft, me)
    toast.success(`${meta.label} saved`, "Changes are live and recorded in the audit log")
  }
  const save = () => {
    setTouched(true)
    if (Object.keys(validate(section, draft)).length) return toast.error("Check the highlighted fields")
    // risky changes ask first
    if (section === "maintenance" && draft.enabled && !settings.maintenance.enabled) return setConfirm(true)
    doSave()
  }

  return (
    <>
      <PageHeader title="Settings" />

      <Card flush className="max-md:border-0 max-md:bg-transparent max-md:shadow-none max-md:overflow-visible">
        <div className="flex flex-col max-md:gap-3 lg:flex-row">
          <nav className="no-scrollbar flex shrink-0 gap-1 overflow-x-auto border-b border-line p-3 max-md:-mx-page max-md:gap-2 max-md:border-0 max-md:px-page max-md:py-0 lg:w-60 lg:flex-col lg:border-r lg:border-b-0">
            {SECTIONS.map((s) => {
              const Icon = s.icon
              return (
                <button key={s.key} onClick={() => go(s.key)}
                  className={cn("flex h-control shrink-0 items-center gap-3 rounded-sm px-3 text-body transition-colors",
                    "max-md:h-9 max-md:gap-2 max-md:rounded-pill max-md:border max-md:px-3.5",
                    s.key === section ? "bg-subtle font-medium text-ink max-md:border-brand max-md:bg-brand max-md:text-white" : "text-secondary hover:bg-subtle hover:text-ink max-md:border-line-strong max-md:bg-surface")}>
                  <Icon className="size-4" strokeWidth={1.75} /> {s.label}
                  {s.key === "maintenance" && settings.maintenance.enabled && <span className="ml-auto size-2 rounded-pill bg-danger" />}
                </button>
              )
            })}
          </nav>

          <div className="min-w-0 flex-1 max-md:overflow-hidden max-md:rounded-card max-md:border max-md:border-line max-md:bg-surface">
            <div className="flex items-center justify-between gap-3 border-b border-line px-card py-4 max-md:hidden">
              <h3>{meta.label}</h3>
              {upd && <span className="text-caption text-muted">Last saved by {upd.by} · {formatDate(upd.at)}</span>}
            </div>
            <Fields section={section} v={draft} set={(k, val) => setDraft((d) => ({ ...d, [k]: val }))} e={errors} />
            {dirty && (
              <div className="sticky bottom-0 flex items-center gap-3 border-t border-line bg-surface px-card py-3 shadow-float">
                <span className="flex-1 text-body text-secondary">You have unsaved changes</span>
                <Button variant="secondary" onClick={() => { setDraft(settings[section]); setTouched(false) }}>Discard</Button>
                <Button onClick={save}>Save changes</Button>
              </div>
            )}
          </div>
        </div>
      </Card>

      <ConfirmModal
        open={confirm}
        onClose={() => setConfirm(false)}
        icon={Construction}
        title="Turn on maintenance mode?"
        description="All users are shown the maintenance message and can't use the app."
        impact={[
          draft.allowWithdrawals ? "Withdrawals stay open" : "Withdrawals are paused",
          draft.allowCards ? "Card payments keep working" : "Card payments are declined",
          "Admins can still use this panel",
        ]}
        reasons={[{ value: "Planned upgrade", label: "Planned upgrade" }, { value: "Incident", label: "Incident / outage" }, { value: "Provider downtime", label: "Provider downtime" }]}
        confirmLabel="Turn on"
        onConfirm={doSave}
      />
    </>
  )
}
