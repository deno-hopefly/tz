import { USERS } from "./mock"

// Withdrawals of this size or more need TWO different admins to approve (maker-checker).
export const DUAL_APPROVAL_LIMIT = 5000

const BANKS = ["HDFC Bank", "Chase", "Barclays", "Emirates NBD", "DBS Bank", "Deutsche Bank"]
const NETWORKS = ["TRC20", "ERC20", "BEP20"]
const FLAGS = [
  "First withdrawal", "New device in last 24h", "Amount 5x higher than usual", "Destination added today",
  "Login from new country", "Multiple withdrawals today",
]
const STATUS = ["Pending review", "Pending review", "Pending review", "Awaiting 2nd approval", "Processing", "Completed", "Completed", "Rejected", "Failed", "Pending review"]

const ago = (h) => new Date(Date.now() - h * 3600000).toISOString()

export const WITHDRAWALS = Array.from({ length: 42 }, (_, i) => {
  const user = USERS[(i * 7 + 3) % USERS.length]
  const crypto = i % 3 === 0
  const big = i % 4 === 1
  const amount = Math.round((big ? 5200 + ((i * 977) % 9000) : 120 + ((i * 431) % 3800)) * 100) / 100
  let status = STATUS[i % STATUS.length]
  if (status === "Awaiting 2nd approval" && amount < DUAL_APPROVAL_LIMIT) status = "Pending review"
  const flags = FLAGS.filter((_, k) => (i + k * 3) % 7 === 0).slice(0, 3)
  const riskScore = Math.min(95, 12 + flags.length * 24 + (big ? 14 : 0) + (i % 9))
  const requestedAt = ago(i * 2.7 + 0.4)
  const firstApproval = { by: "Anita Rao", role: "Finance", at: ago(i * 2.7) }

  return {
    id: `WD-${50231 - i * 3}`,
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    kyc: user.kyc,
    balance: user.balance + amount,
    accountAgeDays: 40 + ((i * 53) % 600),
    previousWithdrawals: (i * 3) % 14,
    amount,
    currency: crypto ? "USDT" : "USD",
    fee: Math.round(amount * (crypto ? 0.005 : 0.01) * 100) / 100,
    method: crypto ? "crypto" : "bank",
    destination: crypto
      ? { network: NETWORKS[i % 3], address: `T${(i * 2654435761).toString(36).toUpperCase()}Qk8mZ2vR7pL1nB6cD4eW${i}` }
      : { bank: BANKS[i % BANKS.length], holder: user.name, account: `••••${String(4410 + i * 37).slice(-4)}`, swift: `${BANKS[i % BANKS.length].slice(0, 4).toUpperCase()}INBB` },
    status,
    requestedAt,
    risk: riskScore >= 60 ? "High" : riskScore >= 35 ? "Medium" : "Low",
    riskScore,
    flags,
    approvals: ["Awaiting 2nd approval", "Processing", "Completed", "Failed"].includes(status)
      ? amount >= DUAL_APPROVAL_LIMIT && status !== "Awaiting 2nd approval"
        ? [firstApproval, { by: "Rahul Verma", role: "Super Admin", at: ago(i * 2.7 - 0.2) }]
        : [firstApproval]
      : [],
    rejection: status === "Rejected" ? { reason: "Destination not verified", by: "Anita Rao", at: ago(i * 2.7 - 0.3) } : null,
    failure: status === "Failed" ? "Bank rejected: account name mismatch" : null,
    txHash: status === "Completed" && crypto ? `0x${(i * 40503).toString(16)}f3c1e8b7d2a9${i}04e6b1` : null,
  }
})
