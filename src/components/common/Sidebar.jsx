import { useEffect, useState } from "react"
import { NavLink, useLocation } from "react-router-dom"
import { ChevronDown, LogOut, Settings, X } from "lucide-react"
import { useEscapeStack } from "@/hooks/useEscapeStack"
import { NAVIGATION } from "@/constants/navigation"
import { useUIStore } from "@/store/ui.store"
import { useUsersStore } from "@/store/users.store"
import { NEEDS_ACTION, useWithdrawalsStore } from "@/store/withdrawals.store"
import { useDepositsStore } from "@/store/deposits.store"
import { useCardsStore } from "@/store/cards.store"
import { useSupportStore } from "@/store/support.store"
import { useRiskStore } from "@/store/risk.store"
import { useApprovalsStore } from "@/store/approvals.store"
import { useRechargeStore } from "@/store/recharge.store"
import { useVouchersStore } from "@/store/vouchers.store"
import { useScanPayStore } from "@/store/scanpay.store"
import { useIntegrationsStore } from "@/store/integrations.store"
import { useHotelsStore, useShoppingStore, useTravelStore } from "@/store/services.stores"
import { useAuthStore } from "@/store/auth.store"
import { cn } from "@/utils/cn"
import Logo from "./Logo"

// Live badge counts (mock store now, API later). Falls back to the static badge in navigation.js.
function useBadge(item) {
  const kycPending = useUsersStore((s) => s.users.filter((u) => u.kyc === "Pending").length)
  const depReview = useDepositsStore((s) => s.deposits.filter((d) => d.status === "Needs review").length)
  const cardIssues = useCardsStore((s) => s.issues.filter((x) => x.status === "Open").length)
  const openTickets = useSupportStore((s) => s.tickets.filter((t) => t.status === "Open").length)
  const riskNew = useRiskStore((s) => s.alerts.filter((a) => a.status === "New").length)
  const me = useAuthStore((s) => s.user?.name)
  const approvalsForMe = useApprovalsStore((s) => s.requests.filter((r) => r.status === "Pending" && r.maker !== me).length)
  const rechargeIssues = useRechargeStore((s) => s.orders.filter((o) => o.status === "Pending" || o.status === "Failed").length)
  const voucherIssues = useVouchersStore((s) => s.orders.filter((o) => o.status === "Pending" || o.status === "Failed").length)
  const scanPayIssues = useScanPayStore((s) => s.disputes.filter((d) => d.status === "Open").length + s.merchants.filter((m) => m.kyb === "Pending").length)
  const integrationIssues = useIntegrationsStore((s) => s.integrations.filter((i) => i.status === "Down" || i.status === "Degraded").length)
  const travelIssues = useTravelStore((s) => s.orders.filter((o) => ["Pending", "Failed", "Cancelled"].includes(o.status)).length)
  const hotelIssues = useHotelsStore((s) => s.orders.filter((o) => ["Pending", "Failed"].includes(o.status)).length)
  const shopIssues = useShoppingStore((s) => s.orders.filter((o) => ["Pending", "Failed", "Returned"].includes(o.status)).length)
  const wdPending = useWithdrawalsStore((s) => s.withdrawals.filter((w) => NEEDS_ACTION.includes(w.status)).length)
  if (item.to === "/kyc") return kycPending || null
  if (item.to === "/withdrawals") return wdPending || null
  if (item.to === "/deposits") return depReview || null
  if (item.to === "/cards") return cardIssues || null
  if (item.to === "/support") return openTickets || null
  if (item.to === "/risk") return riskNew || null
  if (item.to === "/approvals") return approvalsForMe || null
  if (item.to === "/recharge") return rechargeIssues || null
  if (item.to === "/vouchers") return voucherIssues || null
  if (item.to === "/scan-pay") return scanPayIssues || null
  if (item.to === "/integrations") return integrationIssues || null
  if (item.to === "/travel") return travelIssues || null
  if (item.to === "/hotels") return hotelIssues || null
  if (item.to === "/shop") return shopIssues || null
  return item.badge
}

function NavItem({ item: navItem, collapsed, onClick }) {
  const badge = useBadge(navItem)
  const item = { ...navItem, badge }
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      onClick={onClick}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          "group relative flex h-control items-center gap-3 rounded-sm text-body transition-colors",
          collapsed ? "justify-center" : "px-3",
          isActive ? "bg-brand font-medium text-white" : "text-white/65 hover:bg-white/6 hover:text-white",
        )
      }
    >
      <Icon className="size-5 shrink-0" strokeWidth={1.75} />
      {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
      {item.badge &&
        (collapsed ? (
          <span className="absolute top-2 right-3 size-2 rounded-pill bg-gold" />
        ) : (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-pill bg-white/12 px-1.5 text-caption font-medium text-white tabular">
            {item.badge}
          </span>
        ))}
    </NavLink>
  )
}

function NavGroup({ group, collapsed, onNavigate }) {
  const { pathname } = useLocation()
  const hasActive = group.items.some((i) => pathname.startsWith(i.to))
  const [open, setOpen] = useState(true)
  const expanded = open || hasActive

  if (collapsed) {
    return (
      <div className="flex flex-col gap-1 border-t border-white/8 pt-3 first:border-t-0 first:pt-0">
        {group.items.map((it) => (
          <NavItem key={it.to} item={it} collapsed onClick={onNavigate} />
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex h-8 items-center justify-between px-3 text-overline uppercase text-white/40 hover:text-white/70"
      >
        {group.group}
        <ChevronDown className={cn("size-3.5 transition-transform", !expanded && "-rotate-90")} />
      </button>
      {expanded && group.items.map((it) => <NavItem key={it.to} item={it} onClick={onNavigate} />)}
    </div>
  )
}

function SidebarContent({ collapsed, onNavigate, mobile }) {
  const askLogout = useAuthStore((s) => s.askLogout)
  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-header shrink-0 items-center mt-2", collapsed ? "justify-center" : "px-5", mobile && "mt-0 justify-between pr-4")}>
        <Logo collapsed={collapsed} variant="white" size={mobile ? "sm" : "md"} />
        {mobile && (
          <button
            onClick={onNavigate}
            aria-label="Close menu"
            className="flex size-9 items-center justify-center rounded-pill bg-white/8 text-white/80 transition-colors hover:bg-white/12 hover:text-white"
          >
            <X className="size-[18px]" />
          </button>
        )}
      </div>


      <nav className="scroll-dark flex-1 overflow-x-hidden overflow-y-auto px-3 pb-4">
        <div className="flex flex-col gap-4">
          {NAVIGATION.map((g) => (
            <NavGroup key={g.group} group={g} collapsed={collapsed} onNavigate={onNavigate} />
          ))}
        </div>
      </nav>

      <div className={cn("flex shrink-0 flex-col gap-1 border-t border-white/8 p-3", mobile && "pb-[max(0.75rem,env(safe-area-inset-bottom))]")}>
        <NavItem item={{ label: "Settings", to: "/settings", icon: Settings }} collapsed={collapsed} onClick={onNavigate} />
        <button
          onClick={() => { onNavigate?.(); askLogout() }}
          title={collapsed ? "Log out" : undefined}
          className={cn(
            "flex h-control items-center gap-3 rounded-sm text-body text-white/65 transition-colors hover:bg-white/6 hover:text-white",
            collapsed ? "justify-center" : "px-3",
          )}
        >
          <LogOut className="size-5 shrink-0" strokeWidth={1.75} />
          {!collapsed && <span className="flex-1 truncate text-left">Log out</span>}
        </button>
      </div>
    </div>
  )
}

export default function Sidebar() {
  const { sidebarCollapsed, mobileSidebarOpen, setMobileSidebar } = useUIStore()
  const close = () => setMobileSidebar(false)
  useEscapeStack(mobileSidebarOpen, close)
  // lock the page behind the drawer
  useEffect(() => {
    if (!mobileSidebarOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = prev }
  }, [mobileSidebarOpen])
  return (
    <>
      <aside
        className={cn(
          "hidden shrink-0 border-r border-line bg-sidebar transition-[width] duration-200 lg:block",
          sidebarCollapsed ? "w-sidebar-collapsed" : "w-sidebar",
        )}
      >
        <SidebarContent collapsed={sidebarCollapsed} />
      </aside>

      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="animate-fade absolute inset-0 bg-overlay" onClick={close} />
          <aside className="animate-drawer relative h-full w-[86%] max-w-[320px] overflow-hidden rounded-r-[20px] bg-sidebar shadow-float">
            <SidebarContent mobile onNavigate={close} />
          </aside>
        </div>
      )}
    </>
  )
}
