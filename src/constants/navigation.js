import {
  LayoutDashboard, Users, ShieldCheck, AlertTriangle, Wallet, ArrowLeftRight, ArrowDownToLine, ArrowUpFromLine,
  Coins, Percent, CreditCard, ShoppingBag, Gift, Smartphone, Plane, Hotel, Award, Bell, FileText, Headphones,
  UserCog, ClipboardCheck, BarChart3, ScrollText, Plug, Settings, QrCode,
} from "lucide-react"

// `permission` will be used by RequirePermission / sidebar filtering (Step: Roles)
export const NAVIGATION = [
  { group: "Overview", items: [{ label: "Dashboard", to: "/dashboard", icon: LayoutDashboard }] },
  {
    group: "Users & Compliance",
    items: [
      { label: "Users", to: "/users", icon: Users, permission: "users" },
      { label: "KYC Verification", to: "/kyc", icon: ShieldCheck, permission: "kyc", badge: 23 },
      { label: "Risk Alerts", to: "/risk", icon: AlertTriangle, permission: "risk" },
    ],
  },
  {
    group: "Finance",
    items: [
      { label: "Transactions", to: "/transactions", icon: ArrowLeftRight, permission: "transactions" },
      { label: "Deposits", to: "/deposits", icon: ArrowDownToLine, permission: "deposits" },
      { label: "Withdrawals", to: "/withdrawals", icon: ArrowUpFromLine, permission: "withdrawals", badge: 8 },
      { label: "Wallets", to: "/wallets", icon: Wallet, permission: "wallets" },
      { label: "Currencies", to: "/currencies", icon: Coins, permission: "currencies" },
      { label: "Fees & Commission", to: "/fees", icon: Percent, permission: "fees" },
    ],
  },
  {
    group: "Services",
    items: [
      { label: "Virtual Cards", to: "/cards", icon: CreditCard, permission: "cards" },
      { label: "Scan & Pay", to: "/scan-pay", icon: QrCode, permission: "scanpay" },
      { label: "Shopping", to: "/shop", icon: ShoppingBag, permission: "shop" },
      { label: "Vouchers", to: "/vouchers", icon: Gift, permission: "vouchers" },
      { label: "Recharge & Bills", to: "/recharge", icon: Smartphone, permission: "recharge" },
      { label: "Travel", to: "/travel", icon: Plane, permission: "travel" },
      { label: "Hotels", to: "/hotels", icon: Hotel, permission: "hotels" },
    ],
  },
  {
    group: "Engagement",
    items: [
      { label: "Loyalty & Rewards", to: "/rewards", icon: Award, permission: "rewards" },
      { label: "Notifications", to: "/notifications", icon: Bell, permission: "notifications" },
      { label: "CMS", to: "/cms", icon: FileText, permission: "cms" },
      { label: "Support Tickets", to: "/support", icon: Headphones, permission: "support", badge: 14 },
    ],
  },
  {
    group: "Administration",
    items: [
      { label: "Admins & Roles", to: "/admins", icon: UserCog, permission: "admins" },
      { label: "Approvals", to: "/approvals", icon: ClipboardCheck, permission: "approvals" },
      { label: "Reports", to: "/reports", icon: BarChart3, permission: "reports" },
      { label: "Audit Logs", to: "/audit-logs", icon: ScrollText, permission: "audit" },
      { label: "Integrations", to: "/integrations", icon: Plug, permission: "integrations" },
      { label: "Settings", to: "/settings", icon: Settings, permission: "settings" },
    ],
  },
]
