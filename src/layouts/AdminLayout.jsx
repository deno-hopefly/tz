import { Outlet, useMatches } from "react-router-dom"
import Sidebar from "@/components/common/Sidebar"
import Header from "@/components/common/Header"
import BottomNav from "@/components/common/BottomNav"
import Toaster from "@/components/ui/Toaster"
import LogoutConfirm from "@/components/common/LogoutConfirm"
import { cn } from "@/utils/cn"

export default function AdminLayout() {
  // Workspace pages (e.g. Support inbox) fill the screen and scroll inside their own panes.
  const fullHeight = useMatches().some((m) => m.handle?.fullHeight)
  return (
    <div className="flex h-dvh overflow-hidden bg-page">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className={cn("flex-1", fullHeight ? "flex min-h-0 flex-col" : "overflow-y-auto")}>
          <div className={cn("flex flex-col gap-section p-page-sm pb-24 lg:p-page", fullHeight ? "min-h-0 flex-1" : "min-h-full")}>
            <Outlet />
          </div>
        </main>
      </div>
      <BottomNav />
      <Toaster />
      <LogoutConfirm />
    </div>
  )
}
