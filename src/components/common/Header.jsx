import { useNavigate } from "react-router-dom"
import { Bell, ChevronDown, KeyRound, LogOut, Menu, Moon, PanelLeft, Search, Sun, User } from "lucide-react"
import { useUIStore } from "@/store/ui.store"
import { useAuthStore } from "@/store/auth.store"
import Avatar from "@/components/ui/Avatar"
import DropdownMenu from "@/components/ui/DropdownMenu"
import { cn } from "@/utils/cn"

const iconBtn = "flex size-control items-center justify-center rounded-pill text-secondary transition-colors hover:bg-subtle hover:text-ink"

export default function Header() {
  const { toggleSidebar, setMobileSidebar, theme, toggleTheme } = useUIStore()
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  return (
    <header className="flex h-header shrink-0 items-center gap-3 border-b border-line bg-surface px-page-sm lg:px-page">
      <button className={cn(iconBtn, "lg:hidden")} onClick={() => setMobileSidebar(true)}>
        <Menu className="size-5" strokeWidth={1.75} />
      </button>
      <button className={cn(iconBtn, "hidden lg:flex")} onClick={toggleSidebar} title="Toggle sidebar">
        <PanelLeft className="size-5" strokeWidth={1.75} />
      </button>

      <label className="flex h-control max-w-md flex-1 items-center gap-inline rounded-pill bg-subtle px-4">
        <Search className="size-4 text-muted" />
        <input className="min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-muted" placeholder="Search user, email, transaction ID…" />
      </label>

      <div className="ml-auto flex items-center gap-2">
        <button className={iconBtn} onClick={toggleTheme} title={theme === "dark" ? "Light mode" : "Dark mode"}>
          {theme === "dark" ? <Sun className="size-5" strokeWidth={1.75} /> : <Moon className="size-5" strokeWidth={1.75} />}
        </button>
        <button className={cn(iconBtn, "relative")}>
          <Bell className="size-5" strokeWidth={1.75} />
          <span className="absolute top-2.5 right-2.5 size-2 rounded-pill bg-brand ring-2 ring-surface" />
        </button>

        <DropdownMenu
          trigger={({ open, toggle }) => (
            <button onClick={toggle} className={cn("flex items-center gap-2.5 rounded-pill py-1 pr-3 pl-1 transition-colors hover:bg-subtle", open && "bg-subtle")}>
              <Avatar name={user?.name || "Admin"} />
              <span className="hidden text-left md:block">
                <span className="block text-body-strong">{user?.name}</span>
                <span className="block text-caption text-muted">{user?.role}</span>
              </span>
              <ChevronDown className={cn("size-4 text-muted transition-transform", open && "rotate-180")} />
            </button>
          )}
          items={[
            { heading: "Account" },
            { label: "My profile", icon: User },
            { label: "Change password", icon: KeyRound },
            { divider: true },
            { label: "Log out", icon: LogOut, danger: true, onClick: () => { logout(); navigate("/login") } },
          ]}
        />
      </div>
    </header>
  )
}
