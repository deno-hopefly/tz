// Temporary mock data - replaced by API calls when backend is ready.
import { USERS } from "./mock"

const ago = (min) => new Date(Date.now() - min * 60000).toISOString()

export const RECHARGE_CATEGORIES = ["Mobile prepaid", "Mobile postpaid", "DTH / TV", "Electricity", "Internet", "Water"]

export const RECHARGE_PROVIDERS = [
  { id: "jio", name: "Jio", category: "Mobile prepaid", country: "India", aggregator: "BBPS · Razorpay", commission: 2.0, successRate: 98.6, avgSecs: 4, orders24h: 1840, enabled: true },
  { id: "airtel", name: "Airtel", category: "Mobile prepaid", country: "India", aggregator: "BBPS · Razorpay", commission: 2.2, successRate: 97.9, avgSecs: 5, orders24h: 1320, enabled: true },
  { id: "vi", name: "Vi (Vodafone Idea)", category: "Mobile prepaid", country: "India", aggregator: "BBPS · Razorpay", commission: 2.5, successRate: 81.4, avgSecs: 19, orders24h: 410, enabled: true },
  { id: "du", name: "du", category: "Mobile prepaid", country: "UAE", aggregator: "Ding", commission: 3.0, successRate: 99.1, avgSecs: 3, orders24h: 690, enabled: true },
  { id: "etisalat", name: "e& (Etisalat)", category: "Mobile postpaid", country: "UAE", aggregator: "Ding", commission: 1.5, successRate: 98.2, avgSecs: 6, orders24h: 520, enabled: true },
  { id: "tata-play", name: "Tata Play", category: "DTH / TV", country: "India", aggregator: "BBPS · Razorpay", commission: 2.8, successRate: 96.3, avgSecs: 7, orders24h: 260, enabled: true },
  { id: "dewa", name: "DEWA", category: "Electricity", country: "UAE", aggregator: "Direct biller", commission: 0.6, successRate: 99.4, avgSecs: 9, orders24h: 340, enabled: true },
  { id: "bses", name: "BSES Rajdhani", category: "Electricity", country: "India", aggregator: "BBPS · Razorpay", commission: 0.5, successRate: 94.8, avgSecs: 14, orders24h: 220, enabled: true },
  { id: "act", name: "ACT Fibernet", category: "Internet", country: "India", aggregator: "BBPS · Razorpay", commission: 1.2, successRate: 0, avgSecs: 0, orders24h: 0, enabled: false, note: "Biller down since 06:10" },
  { id: "djb", name: "Delhi Jal Board", category: "Water", country: "India", aggregator: "BBPS · Razorpay", commission: 0.4, successRate: 92.1, avgSecs: 16, orders24h: 75, enabled: true },
]

const STATUS = ["Success", "Success", "Success", "Pending", "Success", "Failed", "Success", "Success", "Refunded", "Success", "Pending", "Success"]
const FAIL = ["Operator timeout", "Invalid mobile number", "Biller rejected: amount mismatch", "Plan not available"]

export const RECHARGE_ORDERS = Array.from({ length: 64 }, (_, i) => {
  const user = USERS[(i * 7 + 1) % USERS.length]
  const p = RECHARGE_PROVIDERS.filter((x) => x.enabled || i % 9 === 0)[(i * 3) % 9]
  const status = p.id === "vi" && i % 2 ? "Pending" : STATUS[i % STATUS.length]
  const inr = p.country === "India"
  const amount = inr ? [199, 299, 479, 719, 1450, 2380][i % 6] : [25, 50, 100, 150, 320][i % 5]
  const isBill = ["Electricity", "Water", "Internet", "Mobile postpaid"].includes(p.category)
  return {
    id: `RCH-${String(600200 + i)}`,
    userId: user.id,
    userName: user.name,
    providerId: p.id,
    provider: p.name,
    category: p.category,
    account: isBill ? `${inr ? "CA" : "AC"}${String(1029384756 + i * 7919).slice(0, 10)}` : `${inr ? "+91 98" : "+971 5"}${String(40112233 + i * 1337).slice(0, 8)}`,
    accountLabel: isBill ? "Account number" : "Mobile number",
    plan: !isBill ? (inr ? `${[28, 56, 84][i % 3]} days · ${[1.5, 2, 3][i % 3]} GB/day` : `${amount} AED credit`) : null,
    amount,
    currency: inr ? "INR" : "AED",
    paidUsd: Math.round((inr ? amount * 0.012 : amount * 0.2723) * 100) / 100,
    commission: Math.round((inr ? amount * 0.012 : amount * 0.2723) * p.commission) / 100,
    status,
    providerRef: status === "Failed" ? null : `${p.aggregator.split(" ")[0].toUpperCase()}${(i * 2654435761 >>> 0).toString(36).toUpperCase()}`,
    failureReason: status === "Failed" ? FAIL[i % FAIL.length] : null,
    createdAt: ago(status === "Pending" ? 6 + i * 3 : i * 47 + 3),
    refundedAt: status === "Refunded" ? ago(i * 47 - 30) : null,
  }
})
