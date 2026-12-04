// Temporary mock data - replaced by API calls when backend is ready.
const ago = (min) => new Date(Date.now() - min * 60000).toISOString()

/** Changes that need a second admin (maker-checker). */
export const APPROVAL_TYPES = {
  adjustment: { label: "Balance adjustment", module: "Wallets" },
  fee: { label: "Fee change", module: "Fees" },
  limit: { label: "Limit change", module: "Settings" },
  role: { label: "Permission change", module: "Roles" },
  cardLimit: { label: "Card limit increase", module: "Cards" },
  refund: { label: "Manual refund", module: "Transactions" },
}
export const APPROVAL_STATUSES = ["Pending", "Approved", "Rejected", "Expired"]
export const EXPIRY_HOURS = 48

const R = [
  ["adjustment", "Credit $2,400.00 to Emily Rose (USD)", "Ananya Iyer", 2400, [["balance", "$1,120.00", "$3,520.00"]], "Failed transaction refund · ticket TC-1006", { walletId: "WAL-10235-USD", type: "credit", amount: 2400, reason: "Failed transaction refund" }],
  ["fee", "Bank withdrawal fee 1.00% → 1.25%", "Amit Kulkarni", null, [["fee", "1.00%", "1.25%"], ["minimum", "$2.00", "$2.50"]], "Bank charges went up from next month"],
  ["role", "Give Operations Manager 'Approve' on Cards", "Rohit Singh", null, [["cards", "view, manage", "view, manage, approve"]], "Ops needs to approve card disputes on weekends"],
  ["limit", "Daily withdrawal limit $10,000 → $15,000", "Amit Kulkarni", null, [["daily limit", "$10,000", "$15,000"]], "Requested by business for VIP users"],
  ["cardLimit", "Monthly card limit $10,000 → $25,000 · Liam Wilson", "Fatima Sheikh", 25000, [["monthly limit", "$10,000", "$25,000"]], "User travelling, KYC level 2 verified"],
  ["refund", "Refund $1,850.00 to Michael Chen", "Priya Shah", 1850, [["status", "Completed", "Refunded"]], "Merchant confirmed double charge · TC-1011"],
  ["adjustment", "Debit $1,200.00 from Rohan Das (USDT)", "Vikram Rao", 1200, [["balance", "$4,300.00", "$3,100.00"]], "Duplicate credit correction"],
  ["fee", "Card FX fee 1.50% → 1.75%", "Amit Kulkarni", null, [["fx fee", "1.50%", "1.75%"]], "Processor raised FX markup"],
  ["adjustment", "Credit $5,000.00 to Zara Khan (USD)", "Karan Joshi", 5000, [["balance", "$210.00", "$5,210.00"]], "Goodwill credit"],
  ["role", "Remove 'Manage' on Users from Support Agent", "Ananya Iyer", null, [["users", "view, manage", "view"]], "Least privilege review"],
]
const STATUS = ["Pending", "Pending", "Pending", "Pending", "Pending", "Approved", "Rejected", "Approved", "Expired", "Pending"]

export const APPROVALS = R.map(([type, title, maker, amount, changes, note, payload], i) => {
  const status = STATUS[i]
  const createdAt = ago(i * 190 + 25 + (status === "Expired" ? 60 * 50 : 0))
  return {
    id: `APR-${3300 + i}`,
    type, title, maker, amount, note, payload: payload || null,
    changes: changes.map(([field, from, to]) => ({ field, from, to })),
    status,
    createdAt,
    decidedBy: ["Approved", "Rejected"].includes(status) ? "Rahul Verma" : null,
    decidedAt: ["Approved", "Rejected"].includes(status) ? ago(i * 190) : null,
    decisionNote: status === "Rejected" ? "Needs a statement from the bank first" : status === "Approved" ? "Checked and fine" : null,
  }
})
