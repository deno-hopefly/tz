// Temporary mock data - replaced by API calls when backend is ready.
import { NAVIGATION } from "@/constants/navigation"

const ago = (min) => new Date(Date.now() - min * 60000).toISOString()

/** Every module that can be permissioned, grouped like the sidebar. */
export const PERMISSION_GROUPS = NAVIGATION.map((g) => ({
  group: g.group,
  modules: g.items.map((i) => ({ key: i.permission || "dashboard", label: i.label, icon: i.icon })),
}))
export const ALL_MODULES = PERMISSION_GROUPS.flatMap((g) => g.modules)

/** view = read only, manage = create / edit / block, approve = final money / compliance decisions. */
export const ACTIONS = [
  { key: "view", label: "View", hint: "See the page and data" },
  { key: "manage", label: "Manage", hint: "Create, edit, freeze, reply" },
  { key: "approve", label: "Approve", hint: "Approve or reject requests" },
]
export const APPROVE_MODULES = ["kyc", "withdrawals", "deposits", "approvals", "risk", "cards", "fees"]
export const canHave = (module, action) => action !== "approve" || APPROVE_MODULES.includes(module)

const grant = (keys, actions) => Object.fromEntries(keys.map((k) => [k, actions.filter((a) => canHave(k, a))]))
const ALL = ALL_MODULES.map((m) => m.key)

export const ROLES = [
  {
    id: "super-admin", name: "Super Admin", system: true,
    description: "Full access to everything, including admins, roles and settings.",
    permissions: grant(ALL, ["view", "manage", "approve"]),
  },
  {
    id: "operations", name: "Operations Manager",
    description: "Runs day-to-day operations: users, cards, services and support.",
    permissions: {
      ...grant(["dashboard", "users", "transactions", "deposits", "withdrawals", "wallets", "cards", "shop", "vouchers", "recharge", "travel", "hotels", "support", "notifications", "reports"], ["view", "manage"]),
      ...grant(["deposits", "cards"], ["view", "manage", "approve"]),
    },
  },
  {
    id: "compliance", name: "Compliance Officer",
    description: "Reviews KYC, risk alerts and large withdrawals.",
    permissions: {
      ...grant(["dashboard", "users", "transactions", "wallets", "audit", "reports"], ["view"]),
      ...grant(["kyc", "risk", "withdrawals", "approvals"], ["view", "manage", "approve"]),
    },
  },
  {
    id: "finance", name: "Finance Manager",
    description: "Money movement, fees, currencies and financial reports.",
    permissions: {
      ...grant(["dashboard", "users", "transactions", "wallets", "audit"], ["view"]),
      ...grant(["deposits", "withdrawals", "fees", "currencies", "reports", "approvals"], ["view", "manage", "approve"]),
    },
  },
  {
    id: "support", name: "Support Agent",
    description: "Answers tickets and helps users. Can't approve money movement.",
    permissions: {
      ...grant(["dashboard", "users", "transactions", "deposits", "withdrawals", "cards", "kyc"], ["view"]),
      ...grant(["support"], ["view", "manage"]),
    },
  },
  {
    id: "auditor", name: "Auditor",
    description: "Read-only access for internal and external audits.",
    permissions: grant(ALL.filter((k) => !["admins", "settings", "integrations"].includes(k)), ["view"]),
  },
]

const PEOPLE = [
  ["Rahul Verma", "super-admin", "Active"], ["Ananya Iyer", "super-admin", "Active"],
  ["Priya Shah", "support", "Active"], ["Karan Joshi", "support", "Active"], ["Neha Gupta", "support", "Active"],
  ["Vikram Rao", "compliance", "Active"], ["Sara Thomas", "compliance", "Active"],
  ["Amit Kulkarni", "finance", "Active"], ["Meera Nair", "finance", "Suspended"],
  ["Rohit Singh", "operations", "Active"], ["Fatima Sheikh", "operations", "Active"],
  ["Dev Malhotra", "auditor", "Active"], ["Kabir Anand", "support", "Invited"], ["Ishita Bose", "compliance", "Invited"],
]

export const ADMINS = PEOPLE.map(([name, role, status], i) => ({
  id: `ADM-${101 + i}`,
  name,
  email: `${name.split(" ")[0].toLowerCase()}.${name.split(" ")[1].toLowerCase()}@tizopay.com`,
  role,
  status,
  twoFA: status === "Invited" ? false : i % 5 !== 4,
  lastActive: status === "Invited" ? null : ago(i === 0 ? 1 : (i * 97) % 4000),
  lastIp: status === "Invited" ? null : `103.21.${40 + i}.${(i * 37) % 255}`,
  createdAt: ago(60 * 24 * (30 + i * 19)),
  invitedBy: status === "Invited" ? "Rahul Verma" : null,
}))
