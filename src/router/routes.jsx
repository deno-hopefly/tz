import { lazy, Suspense } from "react"
import { createBrowserRouter, Navigate } from "react-router-dom"
import AdminLayout from "@/layouts/AdminLayout"
import ProtectedRoute from "./ProtectedRoute"
import PublicRoute from "./PublicRoute"
import RouteErrorPage from "@/pages/misc/RouteErrorPage"

const load = (factory) => {
  const C = lazy(factory)
  return (
    <Suspense fallback={null}>
      <C />
    </Suspense>
  )
}

export const router = createBrowserRouter([
  // public pages, open with or without a session
  { path: "/privacy", element: load(() => import("@/pages/legal/PrivacyPage")) },
  { path: "/terms", element: load(() => import("@/pages/legal/TermsPage")) },
  { path: "/help", element: load(() => import("@/pages/legal/HelpPage")) },
  { element: <PublicRoute />, children: [{ path: "/login", element: load(() => import("@/pages/auth/LoginPage")) }] },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/",
        element: <AdminLayout />,
        errorElement: <RouteErrorPage />,
        children: [
          {
            // page errors show inside the layout, so sidebar + header stay usable
            errorElement: <RouteErrorPage />,
            children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: "dashboard", element: load(() => import("@/pages/dashboard/DashboardPage")) },
          { path: "users", element: load(() => import("@/pages/users/UsersPage")) },
          { path: "users/:id", element: load(() => import("@/pages/users/UserDetailPage")) },
          { path: "kyc", element: load(() => import("@/pages/kyc/KycQueuePage")) },
          { path: "risk", element: load(() => import("@/pages/risk/RiskAlertsPage")) },
          { path: "transactions", element: load(() => import("@/pages/transactions/TransactionsPage")) },
          { path: "withdrawals", element: load(() => import("@/pages/withdrawals/WithdrawalsPage")) },
          { path: "deposits", element: load(() => import("@/pages/deposits/DepositsPage")) },
          { path: "wallets", element: load(() => import("@/pages/wallets/WalletsPage")) },
          { path: "currencies", element: load(() => import("@/pages/currencies/CurrenciesPage")) },
          { path: "fees", element: load(() => import("@/pages/fees/FeesPage")) },
          { path: "cards", element: load(() => import("@/pages/cards/CardsPage")) },
          { path: "cards/:id", element: load(() => import("@/pages/cards/CardDetailPage")) },
          { path: "scan-pay", element: load(() => import("@/pages/scanpay/ScanPayPage")) },
          { path: "recharge", element: load(() => import("@/pages/recharge/RechargePage")) },
          { path: "vouchers", element: load(() => import("@/pages/vouchers/VouchersPage")) },
          { path: "travel", element: load(() => import("@/pages/travel/TravelPage")) },
          { path: "hotels", element: load(() => import("@/pages/hotels/HotelsPage")) },
          { path: "shop", element: load(() => import("@/pages/shopping/ShoppingPage")) },
          { path: "rewards", element: load(() => import("@/pages/rewards/RewardsPage")) },
          { path: "support/:id?", handle: { fullHeight: true }, element: load(() => import("@/pages/support/SupportPage")) },
          { path: "notifications", element: load(() => import("@/pages/notifications/NotificationsPage")) },
          { path: "cms", element: load(() => import("@/pages/cms/CmsPage")) },
          { path: "admins", element: load(() => import("@/pages/admins/AdminsPage")) },
          { path: "approvals", element: load(() => import("@/pages/approvals/ApprovalsPage")) },
          { path: "reports", element: load(() => import("@/pages/reports/ReportsPage")) },
          { path: "audit-logs", element: load(() => import("@/pages/audit/AuditLogsPage")) },
          { path: "account/:section?", element: load(() => import("@/pages/account/AccountPage")) },
          { path: "settings", element: load(() => import("@/pages/settings/SettingsPage")) },
          { path: "integrations", element: load(() => import("@/pages/integrations/IntegrationsPage")) },
          { path: "ui-kit", element: load(() => import("@/pages/design-preview/DesignPreviewPage")) },
          { path: "*", element: load(() => import("@/pages/misc/ComingSoonPage")) },
            ],
          },
        ],
      },
    ],
  },
])
