import { Link, NavLink, useNavigate } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import Logo from "@/components/common/Logo"
import ThemeToggle from "@/components/common/ThemeToggle"
import { useAuthStore } from "@/store/auth.store"
import { cn } from "@/utils/cn"

export const LEGAL_LINKS = [
  { to: "/privacy", label: "Privacy policy" },
  { to: "/terms", label: "Terms of use" },
  { to: "/help", label: "Help center" },
]

/** Public layout for Privacy / Terms / Help: open with or without a session. */
export default function LegalLayout({ title, subtitle, updated, toc, children }) {
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()
  const back = user ? "/dashboard" : "/login"

  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <header className="sticky top-0 z-10 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-header max-w-6xl items-center gap-6 px-page-sm sm:px-page">
          <Link to={back}><Logo /></Link>
          <nav className="no-scrollbar hidden flex-1 gap-1 overflow-x-auto md:flex">
            {LEGAL_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  cn("rounded-pill px-3 py-1.5 text-body transition-colors", isActive ? "bg-subtle font-medium text-ink" : "text-secondary hover:text-ink")
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <button onClick={() => navigate(back)} className="flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-body text-secondary hover:bg-subtle hover:text-ink">
              <ArrowLeft className="size-4" /> <span className="hidden sm:inline">{user ? "Back to dashboard" : "Back to sign in"}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-page-sm py-10 sm:px-page">
          <h1 className="text-display">{title}</h1>
          {subtitle && <p className="mt-2 max-w-2xl text-body text-secondary">{subtitle}</p>}
          {updated && <p className="mt-3 text-caption text-muted">Last updated: {updated}</p>}
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-6xl flex-1 gap-10 px-page-sm py-10 sm:px-page">
        {toc && (
          <aside className="hidden w-56 shrink-0 lg:block">
            <nav className="sticky top-24 flex flex-col gap-1">
              <p className="mb-2 text-overline uppercase text-muted">On this page</p>
              {toc.map((t) => (
                <a key={t.id} href={`#${t.id}`} className="rounded-sm px-2 py-1 text-body text-secondary hover:bg-subtle hover:text-ink">
                  {t.title}
                </a>
              ))}
            </nav>
          </aside>
        )}
        <div className="min-w-0 flex-1">{children}</div>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-page-sm py-5 text-caption text-muted sm:px-page">
          <span>© {new Date().getFullYear()} TizoPay. All rights reserved.</span>
          <div className="flex gap-5">
            {LEGAL_LINKS.map((l) => <Link key={l.to} to={l.to} className="hover:text-ink">{l.label}</Link>)}
          </div>
        </div>
      </footer>
    </div>
  )
}

/** Long-form document body: numbered sections with anchors. */
export function LegalDoc({ sections }) {
  return (
    <article className="flex max-w-3xl flex-col gap-10">
      {sections.map((s, i) => (
        <section key={s.id} id={s.id} className="scroll-mt-24">
          <h2 className="mb-3">{i + 1}. {s.title}</h2>
          <div className="flex flex-col gap-3 text-body leading-relaxed text-secondary">
            {s.body.map((p, j) =>
              Array.isArray(p) ? (
                <ul key={j} className="flex list-disc flex-col gap-1.5 pl-5">
                  {p.map((li) => <li key={li}>{li}</li>)}
                </ul>
              ) : (
                <p key={j}>{p}</p>
              ),
            )}
          </div>
        </section>
      ))}
    </article>
  )
}
