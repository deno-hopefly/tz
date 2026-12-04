// Temporary mock data - replaced by API calls when backend is ready.
import { ADMINS } from "./admins.mock"

const ago = (min) => new Date(Date.now() - min * 60000).toISOString()

export const AUDIT_MODULES = ["Users", "KYC", "Withdrawals", "Deposits", "Cards", "Support", "Admins", "Roles", "Settings", "Auth"]
export const SEVERITY = ["Critical", "High", "Normal"]

// [module, action, severity, target type, makeTarget(i), changes(i), reason?]
const EVENTS = [
  ["Auth", "Logged in", "Normal", null, () => null, () => null],
  ["Auth", "Failed login", "High", null, () => null, () => null],
  ["Users", "Froze user", "High", "User", (i) => `TZ${10234 + (i % 24)}`, () => [["status", "Active", "Frozen"]], "Suspicious activity"],
  ["Users", "Blocked user", "Critical", "User", (i) => `TZ${10234 + (i % 24)}`, () => [["status", "Active", "Blocked"]], "Fraud confirmed"],
  ["Users", "Updated phone number", "Normal", "User", (i) => `TZ${10234 + (i % 24)}`, (i) => [["phone", `+1 555 01${i % 90}`, `+1 555 02${i % 90}`]], "Requested by user"],
  ["KYC", "Approved KYC", "Normal", "KYC", (i) => `TZ${10234 + (i % 24)}`, () => [["kyc", "Pending", "Approved"]]],
  ["KYC", "Rejected KYC", "Normal", "KYC", (i) => `TZ${10234 + (i % 24)}`, () => [["kyc", "Pending", "Rejected"]], "Document unreadable"],
  ["Withdrawals", "Approved withdrawal", "High", "Withdrawal", (i) => `WD-${50120 + i}`, (i) => [["status", "Pending review", "Processing"], ["amount", null, `$${(1200 + i * 37).toLocaleString()}`]]],
  ["Withdrawals", "Rejected withdrawal", "High", "Withdrawal", (i) => `WD-${50120 + i}`, () => [["status", "Pending review", "Rejected"]], "Destination not verified"],
  ["Deposits", "Credited deposit manually", "Critical", "Deposit", (i) => `DEP-${70300 + i}`, (i) => [["status", "Needs review", "Completed"], ["credited", null, `$${(500 + i * 23).toLocaleString()}`]], "Verified with bank statement"],
  ["Cards", "Froze card", "High", "Card", (i) => `CRD-${7700 + (i % 46) * 7}`, () => [["status", "Active", "Frozen"]], "Open dispute"],
  ["Cards", "Changed card limits", "Normal", "Card", (i) => `CRD-${7700 + (i % 46) * 7}`, () => [["monthly limit", "$5,000.00", "$10,000.00"]]],
  ["Support", "Resolved ticket", "Normal", "Ticket", (i) => `TC-${1001 + (i % 24)}`, () => [["status", "Pending", "Resolved"]]],
  ["Admins", "Invited admin", "High", "Admin", (i) => `ADM-${101 + (i % 14)}`, () => [["role", null, "Support Agent"]]],
  ["Admins", "Reset 2FA", "Critical", "Admin", (i) => `ADM-${101 + (i % 14)}`, () => [["2FA", "On", "Off"]], "Lost / changed phone"],
  ["Roles", "Updated permissions", "Critical", "Role", () => "operations", () => [["cards", "view, manage", "view, manage, approve"]]],
  ["Settings", "Changed withdrawal fee", "Critical", "Setting", () => "fees.withdrawal.bank", () => [["fee", "1.00%", "1.25%"]]],
]

const DEVICES = ["Chrome 131 · Windows", "Safari 18 · macOS", "Edge 131 · Windows", "Firefox 133 · Ubuntu"]
const CITIES = ["Mumbai, IN", "Bengaluru, IN", "Dubai, AE", "Pune, IN"]

const TARGET_LINK = { User: (id) => `/users/${id}`, KYC: () => "/kyc", Withdrawal: () => "/withdrawals", Deposit: () => "/deposits", Card: (id) => `/cards/${id}`, Ticket: (id) => `/support/${id}`, Admin: () => "/admins", Role: () => "/admins?tab=roles", Setting: () => "/settings" }

export const AUDIT_LOGS = Array.from({ length: 140 }, (_, i) => {
  const ev = EVENTS[(i * 7) % EVENTS.length]
  const [module, action, severity, targetType, target, changes, reason] = ev
  const admin = ADMINS.filter((a) => a.status !== "Invited")[(i * 5) % 12]
  const failed = action === "Failed login"
  const targetId = target(i)
  return {
    id: `LOG-${String(900140 - i)}`,
    at: ago(i * 23 + (i % 5) * 3),
    adminId: admin.id,
    adminName: failed && i % 2 ? null : admin.name,
    adminEmail: failed && i % 2 ? `unknown${i}@mail.com` : admin.email,
    module,
    action,
    severity,
    result: failed ? "Failed" : "Success",
    targetType,
    targetId,
    targetLink: targetType ? TARGET_LINK[targetType](targetId) : null,
    changes: changes(i)?.map(([field, from, to]) => ({ field, from, to })) || [],
    reason: reason || null,
    ip: `103.21.${40 + (i % 9)}.${(i * 37) % 255}`,
    device: DEVICES[i % DEVICES.length],
    location: CITIES[i % CITIES.length],
    requestId: `req_${(i * 2654435761 >>> 0).toString(16)}`,
    note: failed ? (i % 2 ? "Unknown email" : "Wrong password") : null,
  }
})
