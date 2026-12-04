import { NavLink } from "react-router-dom"
import { ArrowLeftRight, Headphones, LayoutDashboard, Menu, Users } from "lucide-react"
import { useUIStore } from "@/store/ui.store"
import { cn } from "@/utils/cn"

// Most used pages - everything else is under "More" (opens the full sidebar)
const TABS = [
  { to: "/dashboard", label: "Home", icon: LayoutDashboard },
  { to: "/users", label: "Users", icon: Users },
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/support", label: "Support", icon: Headphones },
]

const tab = "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors"

/** Mobile / tablet bottom tab bar (hidden on desktop). */
export default function BottomNav() {
  const setMobileSidebar = useUIStore((s) => s.setMobileSidebar)
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="flex h-16 items-stretch">
        {TABS.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => cn(tab, isActive ? "text-brand [[data-theme=dark]_&]:text-white" : "text-muted")}>
            {({ isActive }) => (
              <>
                <span className={cn("flex h-7 w-12 items-center justify-center rounded-pill transition-colors", isActive && "bg-danger-bg [[data-theme=dark]_&]:bg-white/12")}>
                  <Icon className="size-5" strokeWidth={isActive ? 2 : 1.75} />
                </span>
                <span className="truncate">{label}</span>
              </>
            )}
          </NavLink>
        ))}
        <button type="button" onClick={() => setMobileSidebar(true)} className={cn(tab, "text-muted")}>
          <span className="flex h-7 w-12 items-center justify-center"><Menu className="size-5" strokeWidth={1.75} /></span>
          More
        </button>
      </div>
    </nav>
  )
}
