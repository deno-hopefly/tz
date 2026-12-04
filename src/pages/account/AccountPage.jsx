import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Check, Eye, EyeOff, KeyRound, Laptop, Lock, Mail, Phone, ShieldCheck, Smartphone, User, X } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Avatar from "@/components/ui/Avatar"
import StatusBadge from "@/components/ui/StatusBadge"
import Switch from "@/components/ui/Switch"
import ConfirmModal from "@/components/ui/ConfirmModal"
import TwoFactorSetupModal from "@/components/common/TwoFactorSetupModal"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatDate } from "@/utils/format"
import { cn } from "@/utils/cn"

const SECTIONS = [
  { key: "profile", label: "Profile", hint: "Name, email, phone", icon: User },
  { key: "security", label: "Password & security", hint: "Password, 2FA, sessions", icon: Lock },
]

const ago = (min) => new Date(Date.now() - min * 60000).toISOString()
// TEMPORARY mock until the backend is ready
const SESSIONS = [
  { id: "s1", device: "Chrome on Windows", icon: Laptop, ip: "103.21.58.14", location: "Mumbai, IN", at: ago(0), current: true },
  { id: "s2", device: "Safari on iPhone", icon: Smartphone, ip: "94.200.12.7", location: "Dubai, AE", at: ago(180) },
  { id: "s3", device: "Firefox on macOS", icon: Laptop, ip: "49.36.110.2", location: "Delhi, IN", at: ago(2880) },
]
const LOGINS = [
  { id: "l1", at: ago(0), ip: "103.21.58.14", device: "Chrome on Windows", location: "Mumbai, IN", status: "Success" },
  { id: "l2", at: ago(180), ip: "94.200.12.7", device: "Safari on iPhone", location: "Dubai, AE", status: "Success" },
  { id: "l3", at: ago(1500), ip: "185.220.101.4", device: "Unknown device", location: "Frankfurt, DE", status: "Failed" },
  { id: "l4", at: ago(2880), ip: "49.36.110.2", device: "Firefox on macOS", location: "Delhi, IN", status: "Success" },
]

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?[\d\s-]{7,16}$/

/* ───────────────────────── Profile ───────────────────────── */

function Profile() {
  const { user, updateUser } = useAuthStore()
  const initial = { name: user?.name || "", email: user?.email || "", phone: user?.phone || "" }
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const dirty = JSON.stringify(form) !== JSON.stringify(initial)
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const save = (e) => {
    e.preventDefault()
    const err = {}
    if (!form.name.trim()) err.name = "Full name is required"
    else if (form.name.trim().length < 3) err.name = "Name must be at least 3 characters"
    if (!form.email.trim()) err.email = "Email is required"
    else if (!EMAIL_RE.test(form.email.trim())) err.email = "Enter a valid email address"
    if (form.phone.trim() && !PHONE_RE.test(form.phone.trim())) err.phone = "Enter a valid phone number"
    setErrors(err)
    if (Object.keys(err).length) return
    updateUser({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() })
    toast.success("Profile updated")
  }

  return (
    <>
      <Card>
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <Avatar name={user?.name || "Admin"} size="lg" />
          <div className="min-w-0 flex-1">
            <h2 className="truncate">{user?.name || "Admin"}</h2>
            <p className="truncate text-body text-secondary">{user?.email || "No email added"}</p>
          </div>
          <StatusBadge status={user?.role || "Admin"} tone="info" />
        </div>
      </Card>

      <form onSubmit={save}>
        <Card
          title="Personal information"
          subtitle="Visible to other admins in audit logs and approvals"
          footer={
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" disabled={!dirty} onClick={() => { setForm(initial); setErrors({}) }}>Discard</Button>
              <Button type="submit" disabled={!dirty}>Save changes</Button>
            </div>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input className="sm:col-span-2" label="Full name" icon={User} placeholder="Enter your full name" value={form.name} onChange={set("name")} error={errors.name} />
            <Input label="Email address" type="email" icon={Mail} placeholder="name@company.com" value={form.email} onChange={set("email")} error={errors.email} />
            <Input label="Phone number" icon={Phone} placeholder="+971 50 123 4567" value={form.phone} onChange={set("phone")} error={errors.phone} />
          </div>
        </Card>
      </form>

      <Card title="Role & access" subtitle="Only a Super Admin can change roles">
        <dl className="grid gap-4 sm:grid-cols-3">
          {[
            ["Role", user?.role || "Admin"],
            ["Account status", <StatusBadge key="s" status="Active" />],
            ["Last sign-in", formatDate(LOGINS[0].at)],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1">
              <dt className="text-caption text-muted">{k}</dt>
              <dd className="text-body-strong">{v}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </>
  )
}

/* ───────────────────────── Security ───────────────────────── */

const RULES = [
  { key: "length", label: "At least 8 characters", test: (p) => p.length >= 8 },
  { key: "upper", label: "One uppercase letter (A-Z)", test: (p) => /[A-Z]/.test(p) },
  { key: "lower", label: "One lowercase letter (a-z)", test: (p) => /[a-z]/.test(p) },
  { key: "number", label: "One number (0-9)", test: (p) => /\d/.test(p) },
  { key: "special", label: "One special character (!@#$…)", test: (p) => /[^A-Za-z0-9\s]/.test(p) },
  { key: "space", label: "No spaces", test: (p) => p.length > 0 && !/\s/.test(p) },
]
const LEVELS = [
  { label: "Very weak", bar: "bg-danger", text: "text-danger-text" },
  { label: "Weak", bar: "bg-danger", text: "text-danger-text" },
  { label: "Fair", bar: "bg-warning", text: "text-warning-text" },
  { label: "Good", bar: "bg-success", text: "text-success-text" },
  { label: "Strong", bar: "bg-success", text: "text-success-text" },
]
const levelOf = (passed) => (passed <= 1 ? 0 : passed <= 3 ? 1 : passed === 4 ? 2 : passed === 5 ? 3 : 4)

function PasswordInput({ label, placeholder, value, onChange, error, autoComplete = "new-password" }) {
  const [show, setShow] = useState(false)
  return (
    <Input
      label={label}
      type={show ? "text" : "password"}
      icon={KeyRound}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      error={error}
      autoComplete={autoComplete}
      right={
        <button type="button" tabIndex={-1} title={show ? "Hide password" : "Show password"} className="text-muted hover:text-ink" onClick={() => setShow((v) => !v)}>
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      }
    />
  )
}

const EMPTY_PW = { current: "", next: "", confirm: "" }

function ChangePassword() {
  const [pw, setPw] = useState(EMPTY_PW)
  const [errors, setErrors] = useState({})
  const set = (k) => (e) => {
    setPw((f) => ({ ...f, [k]: e.target.value }))
    setErrors((er) => ({ ...er, [k]: undefined }))
  }
  const results = RULES.map((r) => ({ ...r, ok: r.test(pw.next) }))
  const passed = results.filter((r) => r.ok).length
  const allOk = passed === RULES.length
  const level = LEVELS[levelOf(passed)]
  const matches = pw.confirm && pw.confirm === pw.next

  const submit = (e) => {
    e.preventDefault()
    const err = {}
    if (!pw.current) err.current = "Enter your current password"
    if (!pw.next) err.next = "Enter a new password"
    else if (!allOk) err.next = "Password doesn't meet all the requirements"
    else if (pw.next === pw.current) err.next = "New password must be different from the current one"
    if (!pw.confirm) err.confirm = "Confirm your new password"
    else if (pw.confirm !== pw.next) err.confirm = "Passwords do not match"
    setErrors(err)
    if (Object.keys(err).length) return
    // TODO: call API when backend is ready
    setPw(EMPTY_PW)
    toast.success("Password updated", "Other sessions will need to sign in again")
  }

  return (
    <form onSubmit={submit}>
      <Card
        title="Change password"
        subtitle="Use a strong password you don't use on any other site"
        footer={
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" disabled={!pw.current && !pw.next && !pw.confirm} onClick={() => { setPw(EMPTY_PW); setErrors({}) }}>Cancel</Button>
            <Button type="submit">Update password</Button>
          </div>
        }
      >
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
          <div className="flex flex-col gap-4">
            <PasswordInput label="Current password" placeholder="Enter current password" autoComplete="current-password" value={pw.current} onChange={set("current")} error={errors.current} />
            <div className="flex flex-col gap-2">
              <PasswordInput label="New password" placeholder="Enter new password" value={pw.next} onChange={set("next")} error={errors.next} />
              {pw.next && (
                <div className="flex items-center gap-3">
                  <div className="flex flex-1 gap-1">
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className={cn("h-1 flex-1 rounded-pill transition-colors", i < levelOf(passed) ? level.bar : "bg-subtle")} />
                    ))}
                  </div>
                  <span className={cn("w-16 text-right text-caption font-medium", level.text)}>{level.label}</span>
                </div>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <PasswordInput label="Confirm new password" placeholder="Re-enter new password" value={pw.confirm} onChange={set("confirm")} error={errors.confirm} />
              {matches && !errors.confirm && (
                <span className="flex items-center gap-1 text-caption text-success-text"><Check className="size-3.5" /> Passwords match</span>
              )}
            </div>
          </div>

          <div className="h-fit rounded-sm bg-subtle p-4">
            <p className="mb-3 text-body-strong">Password must contain</p>
            <ul className="flex flex-col gap-2">
              {results.map((r) => (
                <li key={r.key} className={cn("flex items-center gap-2 text-body transition-colors", r.ok ? "text-success-text" : "text-secondary")}>
                  <span className={cn("flex size-4 shrink-0 items-center justify-center rounded-pill", r.ok ? "bg-success text-white" : "bg-line-strong text-surface")}>
                    {r.ok ? <Check className="size-3" strokeWidth={3} /> : <X className="size-3" strokeWidth={3} />}
                  </span>
                  {r.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>
    </form>
  )
}

function Security() {
  const user = useAuthStore((s) => s.user)
  const [twoFa, setTwoFa] = useState(false)
  const [setup, setSetup] = useState(false)
  const [disable, setDisable] = useState(false)
  const [sessions, setSessions] = useState(SESSIONS)

  return (
    <>
      <ChangePassword />

      <Card title="2-step verification" subtitle="An extra code is asked when you sign in from a new device">
        <div className="flex items-center gap-4 rounded-sm border border-line p-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle"><ShieldCheck className="size-5" strokeWidth={1.75} /></span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-body-strong">
              Authenticator app <StatusBadge status={twoFa ? "Enabled" : "Off"} tone={twoFa ? "success" : "neutral"} />
            </p>
            <p className="text-caption text-muted">Google Authenticator, Microsoft Authenticator or similar</p>
          </div>
          <Switch label="Authenticator app" checked={twoFa} onChange={(v) => (v ? setSetup(true) : setDisable(true))} />
        </div>
      </Card>

      <TwoFactorSetupModal open={setup} onClose={() => setSetup(false)} onEnabled={() => setTwoFa(true)} account={user?.email || user?.name} />
      <ConfirmModal
        open={disable}
        onClose={() => setDisable(false)}
        tone="danger"
        icon={ShieldCheck}
        title="Turn off 2-step verification?"
        description="Your account will be protected by your password only. You can turn it on again any time."
        confirmLabel="Turn off"
        hideNote
        onConfirm={() => { setTwoFa(false); toast.success("2-step verification turned off") }}
      />

      <Card
        flush
        title="Active sessions"
        subtitle="Devices currently signed in to your account"
        action={sessions.length > 1 && (
          <Button variant="secondary" size="sm" onClick={() => { setSessions((s) => s.filter((x) => x.current)); toast.success("Signed out of all other sessions") }}>
            Sign out all others
          </Button>
        )}
      >
        <div className="mt-2 border-t border-line">
          {sessions.map((s) => {
            const Icon = s.icon
            return (
              <div key={s.id} className="flex items-center gap-4 border-b border-line px-card py-3 last:border-0">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle"><Icon className="size-5" strokeWidth={1.75} /></span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-body-strong">
                    {s.device} {s.current && <StatusBadge status="This device" tone="success" />}
                  </p>
                  <p className="truncate text-caption text-muted">{s.location} · {s.ip} · {s.current ? "Active now" : formatDate(s.at)}</p>
                </div>
                {!s.current && (
                  <Button variant="ghost" size="sm" onClick={() => { setSessions((x) => x.filter((y) => y.id !== s.id)); toast.success("Session signed out") }}>
                    Sign out
                  </Button>
                )}
              </div>
            )
          })}
        </div>
      </Card>

      <Card flush title="Recent sign-ins" subtitle="Sign-in attempts on your account in the last 30 days">
        <div className="mt-2 overflow-x-auto border-t border-line">
          <table className="w-full text-body">
            <thead>
              <tr className="border-b border-line bg-subtle text-left text-caption text-muted">
                {["Date", "Device", "Location", "IP address", "Status"].map((h) => (
                  <th key={h} className="px-card py-2.5 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {LOGINS.map((l) => (
                <tr key={l.id} className="border-b border-line last:border-0">
                  <td className="px-card py-3 whitespace-nowrap">{formatDate(l.at)}</td>
                  <td className="px-card py-3 whitespace-nowrap">{l.device}</td>
                  <td className="px-card py-3 whitespace-nowrap text-secondary">{l.location}</td>
                  <td className="px-card py-3 tabular text-secondary">{l.ip}</td>
                  <td className="px-card py-3"><StatusBadge status={l.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  )
}

/* ───────────────────────── Page ───────────────────────── */

export default function AccountPage() {
  const { section = "profile" } = useParams()
  const navigate = useNavigate()
  const active = SECTIONS.some((s) => s.key === section) ? section : "profile"

  return (
    <>
      <PageHeader title="My account" subtitle="Manage your profile and sign-in security" />

      <div className="flex flex-col gap-section lg:flex-row lg:items-start">
        <Card flush className="lg:sticky lg:top-0 lg:w-64 lg:shrink-0">
          <nav className="no-scrollbar flex gap-1 overflow-x-auto p-2 lg:flex-col">
            {SECTIONS.map((s) => {
              const Icon = s.icon
              const on = s.key === active
              return (
                <button
                  key={s.key}
                  onClick={() => navigate(`/account/${s.key}`)}
                  className={cn(
                    "flex shrink-0 items-center gap-3 rounded-sm px-3 py-2.5 text-left transition-colors",
                    on ? "bg-subtle text-ink" : "text-secondary hover:bg-subtle hover:text-ink",
                  )}
                >
                  <Icon className="size-4 shrink-0" strokeWidth={1.75} />
                  <span className="min-w-0">
                    <span className={cn("block text-body", on && "font-medium")}>{s.label}</span>
                    <span className="hidden text-caption text-muted lg:block">{s.hint}</span>
                  </span>
                </button>
              )
            })}
          </nav>
        </Card>

        <div className="flex min-w-0 max-w-4xl flex-1 flex-col gap-section">
          {active === "profile" ? <Profile /> : <Security />}
        </div>
      </div>
    </>
  )
}
