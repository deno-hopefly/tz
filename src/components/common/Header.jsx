import { Link, useNavigate } from "react-router-dom"
import Logo from "./Logo"
import { ChevronDown, KeyRound, LogOut, Moon, PanelLeft, Sun, User } from "lucide-react"
import { useUIStore } from "@/store/ui.store"
import { useAuthStore } from "@/store/auth.store"
import Avatar from "@/components/ui/Avatar"
import DropdownMenu from "@/components/ui/DropdownMenu"
import NotificationBell from "./NotificationBell"
import { cn } from "@/utils/cn"

const iconBtn = "flex size-control items-center justify-center rounded-pill text-secondary transition-colors hover:bg-subtle hover:text-ink"

export default function Header() {
  const { toggleSidebar, theme, toggleTheme } = useUIStore()
  const { user, askLogout } = useAuthStore()
  const navigate = useNavigate()

  return (
    <header className="flex h-header shrink-0 items-center gap-3 border-b border-line bg-surface px-page-sm lg:px-page">
      {/* mobile: no menu button - the bottom bar "More" opens the sidebar */}
      <Link to="/dashboard" className="lg:hidden" aria-label="Dashboard"><Logo size="sm" /></Link>
      <button className={cn(iconBtn, "hidden lg:flex")} onClick={toggleSidebar} title="Toggle sidebar">
        <PanelLeft className="size-5" strokeWidth={1.75} />
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button className={iconBtn} onClick={toggleTheme} title={theme === "dark" ? "Light mode" : "Dark mode"}>
          {theme === "dark" ? <Sun className="size-5" strokeWidth={1.75} /> : <Moon className="size-5" strokeWidth={1.75} />}
        </button>
        <NotificationBell className={iconBtn} />

        <DropdownMenu
          trigger={({ open, toggle }) => (
            <button onClick={toggle} className={cn("flex items-center gap-2.5 rounded-pill p-1 transition-colors hover:bg-subtle md:pr-3", open && "bg-subtle")} aria-label="Account menu">
              <Avatar name={user?.name || "Admin"} />
              <span className="hidden text-left md:block">
                <span className="block text-body-strong">{user?.name}</span>
                <span className="block text-caption text-muted">{user?.role}</span>
              </span>
              <ChevronDown className={cn("hidden size-4 text-muted transition-transform md:block", open && "rotate-180")} />
            </button>
          )}
          items={[
            { heading: "Account" },
            { label: "My profile", icon: User, onClick: () => navigate("/account/profile") },
            { label: "Change password", icon: KeyRound, onClick: () => navigate("/account/security") },
            { divider: true },
            { label: "Log out", icon: LogOut, danger: true, onClick: askLogout },
          ]}
        />
      </div>

    </header>
  )
}
