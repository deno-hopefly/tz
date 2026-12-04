// Temporary mock data - replaced by API calls when backend is ready.
import { USERS } from "./mock"
import { CARDS } from "./cards.mock"

const ago = (min) => new Date(Date.now() - min * 60000).toISOString()

export const MERCHANT_CATEGORIES = ["Food & drinks", "Grocery", "Retail", "Fuel", "Pharmacy", "Taxi"]
export const MDR = 1.2 // % TizoPay charges the merchant per QR payment

const M = [
  ["Café Bloom", "Food & drinks", "Dubai Marina", "Verified"], ["Al Madina Supermarket", "Grocery", "Deira", "Verified"],
  ["Spice Route Restaurant", "Food & drinks", "Bur Dubai", "Verified"], ["ENOC Station 214", "Fuel", "Al Quoz", "Verified"],
  ["Life Pharmacy", "Pharmacy", "JLT", "Verified"], ["Urban Threads", "Retail", "Karama", "Verified"],
  ["Chai Point", "Food & drinks", "Koramangala, Bengaluru", "Verified"], ["Quick Cab Co.", "Taxi", "Dubai", "Pending"],
  ["Mobile Hub", "Retail", "Satwa", "Pending"], ["Lucky Trading LLC", "Retail", "Naif", "Rejected"],
]

export const QR_MERCHANTS = M.map(([name, category, city, kyb], i) => ({
  id: `MER-${2100 + i}`,
  name, category, city, kyb,
  owner: ["Hassan Ali", "Ravi Menon", "Fatima Noor", "ENOC Retail", "Life Healthcare", "Omar Saeed", "Neha Rao", "Imran Khan", "Joseph D.", "Unknown"][i],
  tradeLicense: kyb === "Rejected" ? "Expired 2025" : `TL-${880210 + i * 37}`,
  qrCodes: kyb === "Verified" ? 1 + (i % 4) : 0,
  volume30d: kyb === "Verified" ? 8000 + ((i * 7919) % 52000) : 0,
  payments30d: kyb === "Verified" ? 120 + ((i * 131) % 900) : 0,
  settlement: "T+1",
  settlementAccount: kyb === "Verified" ? `AE07 •••• ${String(4410 + i * 73).slice(-4)}` : null,
  pendingSettlement: kyb === "Verified" ? Math.round((300 + (i * 977) % 4200) * 100) / 100 : 0,
  enabled: kyb === "Verified" && i !== 5,
  note: i === 5 ? "Paused: 4 disputes in a week" : kyb === "Rejected" ? "Trade licence expired" : null,
  submittedAt: ago(60 * (5 + i * 9)),
}))

const live = QR_MERCHANTS.filter((m) => m.kyb === "Verified")
const STATUS = ["Success", "Success", "Success", "Success", "Declined", "Success", "Pending", "Success", "Refunded", "Success", "Success", "Failed"]
const DECLINE = ["Card frozen", "Insufficient card balance", "Online / QR payments turned off", "Daily limit reached"]

export const QR_PAYMENTS = Array.from({ length: 70 }, (_, i) => {
  const user = USERS[(i * 7 + 2) % USERS.length]
  const card = CARDS.find((c) => c.userId === user.id) || CARDS[i % CARDS.length]
  const m = live[(i * 3) % live.length]
  const status = STATUS[i % STATUS.length]
  const amount = Math.round((6 + ((i * 37) % 180) + (m.category === "Fuel" ? 40 : 0)) * 100) / 100
  return {
    id: `QRP-${String(930100 + i)}`,
    userId: user.id, userName: user.name,
    cardId: card.id, cardLast4: card.last4, cardName: card.name,
    merchantId: m.id, merchant: m.name, category: m.category, city: m.city,
    amount, currency: "USD", paidUsd: amount,
    commission: Math.round(amount * MDR) / 100,
    status,
    providerRef: ["Failed", "Declined"].includes(status) ? null : `AUTH${(i * 2654435761 >>> 0).toString(36).toUpperCase().slice(0, 8)}`,
    failureReason: status === "Declined" ? DECLINE[i % DECLINE.length] : status === "Failed" ? "Network timeout after card was charged" : null,
    createdAt: ago(status === "Pending" ? 4 + i : i * 29 + 3),
    refundedAt: status === "Refunded" ? ago(i * 29 - 20) : null,
  }
})

export const DISPUTE_REASONS = ["Charged but merchant says not paid", "Charged twice", "Wrong amount", "Goods not received", "Didn't make this payment"]

export const QR_DISPUTES = [3, 11, 17, 24, 30, 41, 52].map((p, i) => {
  const pay = QR_PAYMENTS[p]
  const status = ["Open", "Open", "In review", "Open", "Resolved", "Rejected", "In review"][i]
  return {
    id: `DSP-${7700 + i}`,
    paymentId: pay.id, userId: pay.userId, userName: pay.userName, merchant: pay.merchant, merchantId: pay.merchantId, amount: pay.amount,
    reason: DISPUTE_REASONS[i % DISPUTE_REASONS.length],
    note: "I scanned the QR and the money was taken from my card but the shop says it didn't arrive.",
    status,
    createdAt: ago(60 * (2 + i * 7)),
    resolution: status === "Resolved" ? "Refunded to card" : status === "Rejected" ? "Merchant showed proof of delivery" : null,
  }
})
