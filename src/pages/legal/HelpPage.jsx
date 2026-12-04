import { useMemo, useState } from "react"
import { BookOpen, ChevronDown, KeyRound, Mail, MessageCircle, Phone, Search, ShieldCheck, UserCog, Wallet } from "lucide-react"
import Card from "@/components/ui/Card"
import LegalLayout from "./LegalLayout"
import { cn } from "@/utils/cn"

const TOPICS = [
  { icon: KeyRound, title: "Sign in & password", text: "Reset password, locked account" },
  { icon: ShieldCheck, title: "2-step verification", text: "Set up, lost phone, backup codes" },
  { icon: UserCog, title: "Roles & access", text: "Permissions and new admins" },
  { icon: Wallet, title: "Approvals & payouts", text: "Withdrawals, limits, dual approval" },
]

const FAQS = [
  { q: "I forgot my password. How do I reset it?", a: "On the sign-in page click \"Forgot password?\", enter your work email and follow the link we send you. The link works for 30 minutes." },
  { q: "My account is locked after too many attempts.", a: "Accounts lock after repeated failed sign-ins. Wait 30 minutes, or ask a Super Admin to unlock it from Admins & Roles." },
  { q: "I lost my phone with the authenticator app.", a: "Sign in with one of your backup codes, then set up 2-step verification again from My account → Password & security. No backup codes? Contact a Super Admin to reset it." },
  { q: "How do I set up 2-step verification?", a: "Go to My account → Password & security and turn on Authenticator app. Scan the QR code, enter the 6-digit code and save your backup codes." },
  { q: "I can't see a module I need.", a: "Modules are shown by role. Ask a Super Admin to update your role in Admins & Roles." },
  { q: "Why does a withdrawal need a second approval?", a: "Withdrawals above the limit set in Settings → Limits & approvals need a second admin. You can't approve your own request." },
  { q: "How do I sign out of other devices?", a: "Go to My account → Password & security → Active sessions and click \"Sign out all others\"." },
]

const CONTACTS = [
  { icon: Mail, title: "Email support", text: "admin-support@tizopay.com", note: "Reply within 4 business hours" },
  { icon: Phone, title: "Urgent / security", text: "+971 4 000 0000", note: "24/7 for incidents" },
  { icon: MessageCircle, title: "Internal chat", text: "#admin-help", note: "Mon–Fri, 9:00–18:00 GST" },
]

function Faq({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-line last:border-0">
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-center gap-4 px-card py-4 text-left" aria-expanded={open}>
        <span className="flex-1 text-body-strong">{q}</span>
        <ChevronDown className={cn("size-4 shrink-0 text-muted transition-transform", open && "rotate-180")} />
      </button>
      {open && <p className="-mt-1 px-card pb-4 text-body leading-relaxed text-secondary">{a}</p>}
    </div>
  )
}

export default function HelpPage() {
  const [query, setQuery] = useState("")
  const faqs = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? FAQS.filter((f) => (f.q + f.a).toLowerCase().includes(q)) : FAQS
  }, [query])

  return (
    <LegalLayout title="Help center" subtitle="Answers to common questions about the TizoPay Admin Control Center.">
      <div className="flex flex-col gap-10">
        <label className="flex h-12 max-w-xl items-center gap-3 rounded-pill border border-line-strong bg-surface px-5 focus-within:border-ink">
          <Search className="size-4 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search help articles…"
            className="min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-muted"
          />
        </label>

        <section className="flex flex-col gap-4">
          <h2>Popular topics</h2>
          <div className="grid gap-section sm:grid-cols-2 lg:grid-cols-4">
            {TOPICS.map(({ icon: Icon, title, text }) => (
              <button key={title} onClick={() => setQuery(title.split(" ")[0])} className="flex flex-col gap-3 rounded-card border border-line bg-surface p-card text-left transition-colors hover:border-line-strong">
                <span className="flex size-10 items-center justify-center rounded-sm bg-danger-bg text-brand"><Icon className="size-5" strokeWidth={1.75} /></span>
                <span>
                  <span className="block text-body-strong">{title}</span>
                  <span className="block text-caption text-muted">{text}</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <h2>Frequently asked questions</h2>
          <Card flush>
            {faqs.length ? faqs.map((f) => <Faq key={f.q} {...f} />) : (
              <div className="flex flex-col items-center gap-2 px-card py-10 text-center">
                <BookOpen className="size-6 text-muted" />
                <p className="text-body-strong">No results for "{query}"</p>
                <p className="text-caption text-muted">Try another word, or contact support below.</p>
              </div>
            )}
          </Card>
        </section>

        <section className="flex flex-col gap-4">
          <h2>Still need help?</h2>
          <div className="grid gap-section md:grid-cols-3">
            {CONTACTS.map(({ icon: Icon, title, text, note }) => (
              <Card key={title}>
                <div className="flex gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle"><Icon className="size-5" strokeWidth={1.75} /></span>
                  <div className="min-w-0">
                    <p className="text-body-strong">{title}</p>
                    <p className="truncate text-body">{text}</p>
                    <p className="text-caption text-muted">{note}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </LegalLayout>
  )
}
