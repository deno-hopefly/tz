// Temporary mock data - replaced by API calls when backend is ready.
import { USERS } from "./mock"

const ago = (min) => new Date(Date.now() - min * 60000).toISOString()

export const POINT_VALUE_USD = 0.01 // 100 points = $1

/** How users earn. type: perDollar (points per $1 spent) | fixed (once per event). */
export const EARN_RULES = [
  { id: "card", name: "Card payments", hint: "Every card purchase", type: "perDollar", points: 2, monthlyCap: 5000, enabled: true, earned30d: 412000 },
  { id: "bills", name: "Bills & recharge", hint: "Mobile, DTH, electricity", type: "perDollar", points: 3, monthlyCap: 2000, enabled: true, earned30d: 96000 },
  { id: "travel", name: "Flights & hotels", hint: "Confirmed bookings only", type: "perDollar", points: 5, monthlyCap: 10000, enabled: true, earned30d: 188000 },
  { id: "swap", name: "Currency swap", hint: "Swaps over $100", type: "perDollar", points: 1, monthlyCap: 1000, enabled: false, earned30d: 0 },
  { id: "kyc", name: "Finish KYC", hint: "One time", type: "fixed", points: 500, monthlyCap: null, enabled: true, earned30d: 184000 },
  { id: "first-deposit", name: "First deposit", hint: "One time, $50 or more", type: "fixed", points: 1000, monthlyCap: null, enabled: true, earned30d: 151000 },
  { id: "referral", name: "Refer a friend", hint: "When the friend finishes KYC", type: "fixed", points: 2000, monthlyCap: 20000, enabled: true, earned30d: 236000 },
]

export const REWARDS = [
  { id: "cash-5", name: "$5 cashback", kind: "Cashback", cost: 500, stock: null, redeemed30d: 412, enabled: true },
  { id: "cash-25", name: "$25 cashback", kind: "Cashback", cost: 2400, stock: null, redeemed30d: 96, enabled: true },
  { id: "amazon-10", name: "Amazon $10 voucher", kind: "Voucher", cost: 1000, stock: 340, redeemed30d: 188, enabled: true },
  { id: "netflix", name: "Netflix 1 month", kind: "Voucher", cost: 1500, stock: 12, redeemed30d: 74, enabled: true },
  { id: "free-wd", name: "Free bank withdrawal", kind: "Fee waiver", cost: 300, stock: null, redeemed30d: 261, enabled: true },
  { id: "gold-card", name: "Gold card design", kind: "Card", cost: 5000, stock: 0, redeemed30d: 18, enabled: false },
]

const ACT = [
  ["earn", "Card payment · Amazon", 84], ["earn", "Bill payment · DEWA", 45], ["redeem", "$5 cashback", -500], ["earn", "Refer a friend · Zara Khan", 2000],
  ["earn", "Flight booking · Emirates", 1240], ["redeem", "Amazon $10 voucher", -1000], ["earn", "Finish KYC", 500], ["expire", "Points expired (12 months)", -320],
]

export const POINT_ACTIVITY = Array.from({ length: 60 }, (_, i) => {
  const u = USERS[(i * 7 + 3) % USERS.length]
  const [type, text, points] = ACT[i % ACT.length]
  return { id: `PTS-${700400 + i}`, userId: u.id, userName: u.name, type, text, points, at: ago(i * 37 + 4), by: null }
})

/** Mock balance per user. */
export const memberBalance = (userId) => (Number(userId.slice(-3)) * 173) % 9000 + 200
