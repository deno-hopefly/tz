// Temporary mock data - replaced by API calls when backend is ready.
const NAMES = ["Alex Morgan", "Emily Rose", "Michael Chen", "Sophia Patel", "David Kim", "John Carter", "Priya Sharma", "Liam Wilson",
  "Olivia Brown", "Noah Davis", "Ava Martinez", "Ethan Clark", "Mia Lewis", "Lucas Walker", "Isabella Hall", "Arjun Mehta",
  "Zara Khan", "Daniel Young", "Chloe King", "Ryan Scott", "Aisha Ali", "Leo Turner", "Emma Hill", "Rohan Das"]
const COUNTRIES = ["United States", "India", "United Kingdom", "UAE", "Singapore", "Germany"]
const KYC = ["Approved", "Pending", "Approved", "Pending", "Rejected", "Not started", "Pending"]
const STATUS = ["Active", "Active", "Active", "Active", "Frozen", "Blocked"]

export const USERS = NAMES.map((name, i) => ({
  id: `TZ${10234 + i}`,
  name,
  email: `${name.split(" ")[0].toLowerCase()}${i}@mail.com`,
  phone: `+1 555 01${String(i).padStart(2, "0")}`,
  country: COUNTRIES[i % COUNTRIES.length],
  kyc: KYC[i % KYC.length],
  status: STATUS[(i * 5) % STATUS.length],
  balance: Math.round(((i * 7919) % 15000) * 100 + (i % 3) * 25) / 100,
  cards: i % 4,
  wallets: ["USD", "USDT", "EUR", "INR"].slice(0, (i % 3) + 1),
  txnCount: 12 + ((i * 37) % 240),
  kycSubmitted: new Date(Date.now() - ((i * 11) % 96) * 3600000 - 1800000).toISOString(),
  dob: new Date(1985 + (i % 15), i % 12, (i % 26) + 1).toISOString(),
  device: ["iPhone 15 · iOS 18", "Pixel 8 · Android 15", "Chrome · Windows", "Samsung S24 · Android 15"][i % 4],
  twoFA: i % 3 !== 2,
  referral: i % 4 === 0 ? `REF${4410 + i}` : null,
  joined: new Date(2026, i % 11, (i % 27) + 1, 10, 42).toISOString(),
  // newest users near "today" so date presets show results
  lastLogin: new Date(Date.now() - ((i * 7) % 72) * 3600000).toISOString(),
}))
// a few very recent signups
USERS.slice(-6).forEach((u, k) => { u.joined = new Date(Date.now() - k * 2 * 86400000).toISOString() })

export const RECENT_TRANSACTIONS = [
  { id: "TXN-88231", user: "Alex Morgan", type: "Card Top-up", amount: 500, currency: "USD", status: "Completed", date: "2026-12-03T10:42:00" },
  { id: "TXN-88230", user: "Emily Rose", type: "Withdrawal", amount: -1200, currency: "USDT", status: "Pending", date: "2026-12-03T10:15:00" },
  { id: "TXN-88229", user: "Michael Chen", type: "Flight Booking", amount: -342.5, currency: "USD", status: "Completed", date: "2026-12-03T09:58:00" },
  { id: "TXN-88228", user: "Sophia Patel", type: "Mobile Recharge", amount: -20, currency: "USD", status: "Failed", date: "2026-12-03T09:40:00" },
  { id: "TXN-88227", user: "David Kim", type: "Deposit", amount: 2500, currency: "USDT", status: "Completed", date: "2026-12-03T09:12:00" },
  { id: "TXN-88226", user: "Priya Sharma", type: "Voucher Purchase", amount: -50, currency: "USD", status: "Completed", date: "2026-12-03T08:47:00" },
]

export const ATTENTION = [
  { label: "KYC pending review", count: 23, to: "/kyc", tone: "warning" },
  { label: "Withdrawals awaiting approval", count: 8, to: "/withdrawals", tone: "warning" },
  { label: "Open support tickets", count: 14, to: "/support", tone: "info" },
  { label: "Failed recharges (24h)", count: 5, to: "/recharge", tone: "danger" },
  { label: "Card issue reports", count: 3, to: "/cards", tone: "danger" },
]

// last 30 days volume (USD) + transaction count
const VOL = [52, 61, 48, 70, 66, 58, 74, 81, 69, 63, 88, 92, 79, 85, 97, 90, 76, 84, 101, 95, 88, 107, 112, 98, 104, 118, 109, 121, 115, 128]
export const VOLUME = VOL.map((v, i) => ({
  day: new Date(2026, 10, 4 + i).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }),
  volume: v * 1000,
  count: Math.round(v * 9.4),
}))

export const SERVICE_MIX = [
  { label: "Card spend", value: 38 },
  { label: "Wallet transfers", value: 24 },
  { label: "Travel & hotels", value: 16 },
  { label: "Recharge & bills", value: 12 },
  { label: "Shopping & vouchers", value: 10 },
]
