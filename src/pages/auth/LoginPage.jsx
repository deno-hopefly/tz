import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, FileClock, Lock, Mail, ShieldCheck, Users } from "lucide-react"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Checkbox from "@/components/ui/Checkbox"
import Logo from "@/components/common/Logo"
import ThemeToggle from "@/components/common/ThemeToggle"
import { CodeInput } from "@/components/common/TwoFactorSetupModal"
import { LEGAL_LINKS } from "@/pages/legal/LegalLayout"
import { useAuthStore } from "@/store/auth.store"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const FEATURES = [
  { icon: ShieldCheck, title: "Bank-grade security", text: "2-step verification, IP allowlist and session controls" },
  { icon: Users, title: "Role-based access", text: "Every admin sees only what their role allows" },
  { icon: FileClock, title: "Full audit trail", text: "Every action is logged with who, what and when" },
]

// Login hero: three app cards fanned diagonally (back → front)
const HERO_CARDS = [
  { src: "tizo_darkgold_virtual_card1.png", cls: "left-0 top-[24%] w-[50%] rotate-[-10deg] brightness-90" },
  { src: "tizo_silver_card1.png", cls: "right-0 top-[24%] w-[50%] rotate-[10deg] brightness-90" },
  { src: "tizo_gold_card1.png", cls: "left-[21%] top-[6%] w-[58%] ring-1 ring-white/25 shadow-[0_40px_70px_-15px_rgba(0,0,0,0.65)]!" },
]

const fakeRequest = (ms = 700) => new Promise((r) => setTimeout(r, ms))

function Heading({ title, text }) {
  return (
    <div className="flex flex-col gap-1">
      <h1>{title}</h1>
      <p className="text-body text-secondary">{text}</p>
    </div>
  )
}

function ErrorBanner({ children }) {
  return (
    <div className="flex items-start gap-2 rounded-sm bg-danger-bg px-3 py-2.5 text-body text-danger-text" role="alert">
      <AlertCircle className="mt-0.5 size-4 shrink-0" /> {children}
    </div>
  )
}

/* Step 1 - email + password */
function SignIn({ onNext, onForgot }) {
  const [form, setForm] = useState({ email: "", password: "" })
  const [remember, setRemember] = useState(false)
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setErrors((er) => ({ ...er, [k]: undefined, form: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const err = {}
    if (!form.email.trim()) err.email = "Email is required"
    else if (!EMAIL_RE.test(form.email.trim())) err.email = "Enter a valid email address"
    if (!form.password) err.password = "Password is required"
    setErrors(err)
    if (Object.keys(err).length) return
    setLoading(true)
    // TODO: POST /auth/login when the backend is ready
    await fakeRequest()
    setLoading(false)
    onNext({ email: form.email.trim(), remember })
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-section">
      <Heading title="Sign in to Admin" text="Enter your work email and password to continue." />
      {errors.form && <ErrorBanner>{errors.form}</ErrorBanner>}
      <div className="flex flex-col gap-stack">
        <Input
          label="Work email" type="email" icon={Mail} autoComplete="username" autoFocus
          placeholder="name@tizopay.com" value={form.email} onChange={set("email")} error={errors.email}
        />
        <div className="flex flex-col gap-label">
          <Input
            label="Password" type={show ? "text" : "password"} icon={Lock} autoComplete="current-password"
            placeholder="Enter your password" value={form.password} onChange={set("password")} error={errors.password}
            right={
              <button type="button" tabIndex={-1} title={show ? "Hide password" : "Show password"} onClick={() => setShow((v) => !v)} className="text-muted hover:text-ink">
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            }
          />
        </div>
        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-body text-secondary">
            <Checkbox checked={remember} onChange={setRemember} label="Keep me signed in" /> Keep me signed in
          </label>
          <button type="button" onClick={onForgot} className="text-body-strong text-brand hover:underline">Forgot password?</button>
        </div>
      </div>
      <Button type="submit" loading={loading} className="w-full justify-center">Sign in</Button>
    </form>
  )
}

/* Step 2 - 2FA code */
function Verify({ email, onBack, onDone }) {
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (code.length !== 6) return setError("Enter the 6-digit code from your authenticator app")
    setLoading(true)
    // TODO: POST /auth/2fa when the backend is ready (mock: any 6 digits)
    await fakeRequest()
    onDone()
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-section">
      <span className="flex size-12 items-center justify-center rounded-pill bg-danger-bg text-brand">
        <ShieldCheck className="size-6" strokeWidth={1.75} />
      </span>
      <Heading title="2-step verification" text={<>Enter the 6-digit code from your authenticator app for <span className="font-medium text-ink">{email}</span>.</>} />
      <div className="flex flex-col gap-2">
        <CodeInput value={code} onChange={(v) => { setCode(v); setError("") }} error={error} />
        {error && <p className="text-center text-caption text-danger-text">{error}</p>}
      </div>
      <Button type="submit" loading={loading} className="w-full justify-center">Verify & sign in</Button>
      <p className="text-center text-caption text-muted">
        Lost your phone? Use one of your backup codes or contact a Super Admin.
      </p>
      <button type="button" onClick={onBack} className="flex items-center justify-center gap-1.5 text-body text-secondary hover:text-ink">
        <ArrowLeft className="size-4" /> Back to sign in
      </button>
    </form>
  )
}

/* Forgot password */
function Forgot({ onBack }) {
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!EMAIL_RE.test(email.trim())) return setError("Enter a valid email address")
    setLoading(true)
    // TODO: POST /auth/forgot-password when the backend is ready
    await fakeRequest()
    setLoading(false)
    setSent(true)
  }

  if (sent)
    return (
      <div className="flex flex-col gap-section">
        <span className="flex size-12 items-center justify-center rounded-pill bg-success-bg text-success-text">
          <CheckCircle2 className="size-6" strokeWidth={1.75} />
        </span>
        <Heading title="Check your email" text={<>If an admin account exists for <span className="font-medium text-ink">{email}</span>, we've sent a link to reset your password. The link expires in 30 minutes.</>} />
        <Button onClick={onBack} className="w-full justify-center">Back to sign in</Button>
      </div>
    )

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-section">
      <Heading title="Reset your password" text="Enter your work email and we'll send you a link to reset your password." />
      <Input label="Work email" type="email" icon={Mail} autoFocus placeholder="name@tizopay.com" value={email} onChange={(e) => { setEmail(e.target.value); setError("") }} error={error} />
      <Button type="submit" loading={loading} className="w-full justify-center">Send reset link</Button>
      <button type="button" onClick={onBack} className="flex items-center justify-center gap-1.5 text-body text-secondary hover:text-ink">
        <ArrowLeft className="size-4" /> Back to sign in
      </button>
    </form>
  )
}

export default function LoginPage() {
  const [step, setStep] = useState("signin") // signin | verify | forgot
  const [pending, setPending] = useState(null)
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()

  const finish = () => {
    login({ name: "Rahul Verma", role: "Super Admin", email: pending.email, phone: "+971 50 123 4567" })
    navigate("/dashboard", { replace: true })
  }

  return (
    <div className="flex min-h-dvh flex-col bg-page lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* Mobile / tablet brand header - form sheet slides over its bottom edge */}
      <div className="relative overflow-hidden bg-linear-to-br from-brand to-brand-dark px-5 pt-4 pb-10 text-white sm:px-8 lg:hidden">
        <div aria-hidden="true" className="absolute top-1/2 left-1/2 size-72 -translate-x-1/2 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex items-center justify-between">
          <Logo variant="white" />
          <ThemeToggle className="text-white hover:bg-white/10 hover:text-white" />
        </div>
        <p className="relative mt-4 text-overline uppercase text-gold">Admin Control Center</p>
        <p className="relative mt-1.5 max-w-xs text-h2 font-semibold leading-snug">Manage users, money and services in one place.</p>
        <div aria-hidden="true" className="pointer-events-none relative mx-auto mt-4 w-[72%] max-w-[300px] select-none">
          <div className="relative aspect-[1000/480]">
            {HERO_CARDS.map((c) => (
              <img
                key={c.src}
                src={`/assets/images/cards/${c.src}`}
                alt=""
                draggable={false}
                className={`absolute rounded-[8px] shadow-[0_16px_32px_-10px_rgba(0,0,0,0.55)] ${c.cls}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Brand panel - same red gradient as the app onboarding */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-linear-to-br from-brand to-brand-dark p-12 text-white lg:flex">
        <Logo variant="white" size="lg" className="relative" />

        <div className="relative mt-12">
          <p className="text-overline uppercase text-gold">Admin Control Center</p>
          <p className="mt-4 max-w-lg text-[40px] leading-[1.15] font-semibold tracking-tight">
Manage users, money and services in one place.</p>
        </div>

        {/* App cards fanned - centred hero */}
        <div className="relative flex flex-1 items-center justify-center py-6">
          {/* soft glow behind the cards */}
          <div aria-hidden="true" className="absolute size-[70%] max-h-[420px] max-w-[420px] rounded-full bg-white/10 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none relative mb-6 w-[88%] max-w-[600px] select-none">
            <div className="relative aspect-[1000/480]">
              {HERO_CARDS.map((c) => (
                <img
                  key={c.src}
                  src={`/assets/images/cards/${c.src}`}
                  alt=""
                  draggable={false}
                  className={`absolute rounded-[14px] shadow-[0_24px_48px_-12px_rgba(0,0,0,0.55)] ${c.cls}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="relative mb-10">
          <ul className="grid grid-cols-3 gap-6 border-t border-white/15 pt-6">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex flex-col gap-3">
                <span className="flex size-9 items-center justify-center rounded-sm bg-white/10">
                  <Icon className="size-[18px]" strokeWidth={1.75} />
                </span>
                <div>
                  <p className="text-body-strong">{title}</p>
                  <p className="mt-0.5 text-caption text-white/65">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-caption text-white/50">© {new Date().getFullYear()} TizoPay. All rights reserved.</p>
      </aside>

      {/* Form side */}
      <main className="relative z-10 -mt-6 flex flex-1 flex-col rounded-t-[24px] bg-surface lg:mt-0 lg:min-h-dvh lg:items-center lg:justify-center lg:rounded-none lg:bg-page lg:px-page lg:py-20">
        <ThemeToggle className="absolute top-6 right-6 hidden lg:flex" />
        <div className="mx-auto flex w-full max-w-md flex-col gap-6 px-5 pt-6 pb-5 sm:px-8 lg:p-0">
            <div className="lg:rounded-card lg:border lg:border-line lg:bg-surface lg:p-8">
              {step === "signin" && <SignIn onNext={(p) => { setPending(p); setStep("verify") }} onForgot={() => setStep("forgot")} />}
              {step === "verify" && <Verify email={pending?.email} onBack={() => setStep("signin")} onDone={finish} />}
              {step === "forgot" && <Forgot onBack={() => setStep("signin")} />}
            </div>
            <p className="flex items-center justify-center gap-1 text-center text-[10px] whitespace-nowrap text-muted min-[400px]:text-caption">
              <Lock className="size-3 shrink-0" /> Authorised personnel only. All activity is monitored and logged.
            </p>
        </div>
        <footer className="mt-auto flex lg:absolute lg:inset-x-0 lg:bottom-0 flex-wrap items-center justify-center gap-x-5 gap-y-1 border-t border-line px-page py-4 text-caption text-muted">
          {LEGAL_LINKS.map((l) => <Link key={l.to} to={l.to} className="hover:text-ink">{l.label}</Link>)}
          <span>v1.0.0</span>
        </footer>
      </main>
    </div>
  )
}
