// Temporary mock data - replaced by API calls when backend is ready.
import { USERS } from "./mock"

const ago = (min) => new Date(Date.now() - min * 60000).toISOString()

/** Rules the risk engine runs. `score` = base score when it fires. */
export const RISK_RULES = [
  { key: "large-txn", name: "Large transaction", category: "Transaction", score: 72, text: (a) => `Single transfer of $${a.toLocaleString()} is 8× the user's average` },
  { key: "velocity", name: "High velocity", category: "Transaction", score: 64, text: () => "12 transfers in 30 minutes to 9 different receivers" },
  { key: "structuring", name: "Possible structuring", category: "AML", score: 81, text: () => "5 deposits just under $1,000 within 24 hours" },
  { key: "sanctions", name: "Sanctions list match", category: "AML", score: 93, text: () => "Name is a 87% match with an entry on the OFAC list" },
  { key: "new-device", name: "New device + withdrawal", category: "Account", score: 58, text: () => "Withdrawal started 6 minutes after login from a new device" },
  { key: "failed-logins", name: "Many failed logins", category: "Account", score: 46, text: () => "9 failed login attempts from 3 countries in 1 hour" },
  { key: "geo", name: "High-risk country", category: "Account", score: 55, text: () => "Login from a country on the high-risk list" },
  { key: "card-fraud", name: "Card testing pattern", category: "Card", score: 77, text: () => "6 small declined card payments at different merchants" },
]

export const ALERT_STATUSES = ["New", "Investigating", "Escalated", "Resolved", "Dismissed"]
export const OPEN_STATUSES = ["New", "Investigating", "Escalated"]
export const riskLevel = (score) => (score >= 70 ? "High" : score >= 40 ? "Medium" : "Low")

const STATUS = ["New", "New", "Investigating", "New", "Escalated", "Resolved", "Dismissed", "Investigating", "New", "Resolved"]
const MERCHANTS = ["Binance P2P", "Wise transfer", "Unknown merchant", "Amazon", "Crypto exchange", "Bank transfer"]

export const RISK_ALERTS = Array.from({ length: 38 }, (_, i) => {
  const user = USERS[(i * 5 + 3) % USERS.length]
  const rule = RISK_RULES[i % RISK_RULES.length]
  const amount = 900 + ((i * 2731) % 24000)
  const score = Math.min(99, rule.score + ((i * 13) % 17) - 6)
  const status = STATUS[i % STATUS.length]
  const created = i * 41 + 4
  return {
    id: `RA-${String(4400 + i)}`,
    userId: user.id,
    userName: user.name,
    userCountry: user.country,
    kyc: user.kyc,
    rule: rule.key,
    ruleName: rule.name,
    category: rule.category,
    summary: rule.text(amount),
    score,
    amount: ["Transaction", "AML", "Card"].includes(rule.category) ? amount : null,
    status,
    assignee: status === "New" ? null : ["Vikram Rao", "Sara Thomas"][i % 2],
    createdAt: ago(created),
    evidence: Array.from({ length: 3 + (i % 3) }, (_, k) => ({
      id: `TXN-${71000 + i * 10 + k}`,
      label: MERCHANTS[(i + k) % MERCHANTS.length],
      amount: Math.round(amount / (k + 1.6)),
      at: ago(created + k * 9 + 2),
      flagged: k === 0,
    })),
    signals: [
      ["Account age", `${30 + ((i * 17) % 600)} days`],
      ["Device", i % 3 ? "Known device" : "New device"],
      ["IP country", i % 4 === 0 ? "Nigeria" : user.country],
      ["Previous alerts", String(i % 4)],
    ],
    history: status === "New" ? [] : [{ title: `Assigned to ${["Vikram Rao", "Sara Thomas"][i % 2]}`, time: ago(created - 10), tone: "info" }],
    resolution: status === "Resolved" ? "Verified source of funds with the user" : status === "Dismissed" ? "False positive · known salary payment" : null,
  }
})
