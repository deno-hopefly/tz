import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Eye, EyeOff, Lock, Mail } from "lucide-react"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Logo from "@/components/common/Logo"
import { useAuthStore } from "@/store/auth.store"

export default function LoginPage() {
  const [show, setShow] = useState(false)
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()

  const submit = (e) => {
    e.preventDefault()
    login({ name: "Rahul Verma", role: "Super Admin", email: e.target.email?.value || "admin@tizopay.com", phone: "+971 50 123 4567" })
    navigate("/dashboard")
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* Brand panel - same red gradient as the app onboarding */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-linear-to-b from-brand to-brand-dark p-12 text-white lg:flex">
        <Logo variant="white" size="lg" />
        <div className="max-w-md">
          <p className="text-overline uppercase text-gold">Control Center</p>
          <p className="mt-3 text-display">Manage users, money and services in one place.</p>
          <p className="mt-4 text-body text-white/70">
            Secure access for TizoPay Super Admins and authorised team members.
          </p>
        </div>
        <p className="text-caption text-white/50">© 2026 TizoPay. All rights reserved.</p>
        <div className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-pill border-40 border-white/5" />
      </div>

      {/* Form */}
      <div className="flex items-center justify-center bg-page p-page">
        <form onSubmit={submit} className="flex w-full max-w-sm flex-col gap-section">
          <div className="lg:hidden"><Logo size="lg" /></div>
          <div>
            <h1>Welcome back</h1>
            <p className="text-body text-secondary">Sign in to your admin account.</p>
          </div>
          <div className="flex flex-col gap-stack">
            <Input name="email" label="Email" type="email" icon={Mail} placeholder="admin@tizopay.com" defaultValue="admin@tizopay.com" />
            <Input
              label="Password"
              type={show ? "text" : "password"}
              icon={Lock}
              placeholder="Enter password"
              defaultValue="password"
              right={
                <button type="button" onClick={() => setShow((v) => !v)} className="text-muted hover:text-ink">
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              }
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-body text-secondary">
                <input type="checkbox" className="size-4 accent-ink" /> Remember me
              </label>
              <button type="button" className="text-body-strong text-brand hover:underline">Forgot password?</button>
            </div>
          </div>
          <Button type="submit" className="w-full justify-center">Sign in</Button>
          <p className="text-center text-caption text-muted">Protected by 2FA. All admin activity is logged.</p>
        </form>
      </div>
    </div>
  )
}
