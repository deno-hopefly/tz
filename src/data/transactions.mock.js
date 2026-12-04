import { USERS } from "./mock"

// Temporary platform-wide ledger (replaced by API).
// direction: "in" = money into the platform/user wallet, "out" = money leaves the user wallet.
export const TXN_TYPES = {
  deposit:   { label: "Deposit",          direction: "in",  category: "Wallet" },
  withdraw:  { label: "Withdrawal",       direction: "out", category: "Wallet" },
  transfer:  { label: "Transfer",         direction: "out", category: "Wallet" },
  exchange:  { label: "Currency exchange", direction: "out", category: "Wallet" },
  cardTopup: { label: "Card top-up",      direction: "out", category: "Cards" },
  cardSpend: { label: "Card payment",     direction: "out", category: "Cards" },
  recharge:  { label: "Mobile recharge",  direction: "out", category: "Bills" },
  bill:      { label: "Bill payment",     direction: "out", category: "Bills" },
  voucher:   { label: "Voucher",          direction: "out", category: "Shopping" },
  shop:      { label: "Shopping order",   direction: "out", category: "Shopping" },
  flight:    { label: "Flight booking",   direction: "out", category: "Travel" },
  hotel:     { label: "Hotel booking",    direction: "out", category: "Travel" },
  cashback:  { label: "Cashback",         direction: "in",  category: "Rewards" },
  refund:    { label: "Refund",           direction: "in",  category: "Wallet" },
}

const DETAILS = {
  deposit: ["USDT · TRC20", "USDT · ERC20", "Bank transfer · SWIFT"],
  withdraw: ["To bank ••4410", "USDT · TRC20 address", "To bank ••8821"],
  transfer: ["To Emily Rose", "To David Kim", "To Priya Sharma"],
  exchange: ["USD → EUR", "USDT → USD", "USD → INR"],
  cardTopup: ["Wallet → Personal Card", "Wallet → Travel Card"],
  cardSpend: ["Amazon", "Spotify", "Starbucks", "Apple Store", "Uber", "Netflix"],
  recharge: ["Airtel prepaid", "Jio prepaid", "Vodafone"],
  bill: ["Electricity · Tata Power", "Internet · ACT", "Water bill"],
  voucher: ["Netflix gift card", "Amazon gift card", "Google Play"],
  shop: ["Order #SH-2231 · Headphones", "Order #SH-2240 · Smart watch"],
  flight: ["DEL → DXB · Emirates", "BOM → SIN · IndiGo", "JFK → LHR · BA"],
  hotel: ["Marriott Dubai · 2 nights", "Hilton Singapore · 3 nights"],
  cashback: ["Card spend cashback", "Referral bonus"],
  refund: ["Refund · cancelled flight", "Refund · failed recharge"],
}
const PROVIDERS = {
  Wallet: "TizoPay Ledger", Cards: "CardIssuer API", Bills: "BillPay Gateway",
  Shopping: "Voucher Hub", Travel: "TravelConnect", Rewards: "TizoPay Rewards",
}
const KEYS = Object.keys(TXN_TYPES)
const STATUS = ["Completed", "Completed", "Completed", "Completed", "Completed", "Pending", "Failed", "Completed", "Processing", "Completed"]
const NAMES = Object.fromEntries(USERS.map((u) => [u.id, u]))

export const TRANSACTIONS = Array.from({ length: 140 }, (_, i) => {
  const key = KEYS[(i * 7 + (i % 5)) % KEYS.length]
  const t = TXN_TYPES[key]
  const user = USERS[(i * 5) % USERS.length]
  const base = { deposit: 900, withdraw: 700, exchange: 400, flight: 380, hotel: 260, shop: 120, cardTopup: 300 }[key] || 40
  const amount = Math.round((base * (0.3 + ((i * 37) % 100) / 60)) * 100) / 100
  const fee = t.category === "Rewards" || key === "refund" ? 0 : Math.round(amount * (key === "withdraw" ? 0.01 : key === "exchange" ? 0.015 : 0.005) * 100) / 100
  const currency = ["deposit", "withdraw"].includes(key) && i % 2 ? "USDT" : "USD"
  const status = key === "cashback" || key === "refund" ? "Completed" : STATUS[i % STATUS.length]
  const date = new Date(Date.now() - (i * 3.3 + (i % 4)) * 3600000).toISOString()
  return {
    id: `TXN-${90412 - i * 7}`,
    type: key,
    userId: user.id,
    userName: user.name,
    description: DETAILS[key][i % DETAILS[key].length],
    amount,
    fee,
    currency,
    direction: t.direction,
    status,
    date,
    provider: PROVIDERS[t.category],
    providerRef: `${t.category.slice(0, 3).toUpperCase()}-${(7741203 + i * 911).toString(36).toUpperCase()}`,
    txHash: currency === "USDT" ? `0x${(i * 2654435761).toString(16).padStart(8, "0")}a9f3c1e8b7d2${i}f04e6` : null,
    failureReason: status === "Failed" ? ["Insufficient balance", "Provider timeout", "Card declined by issuer", "Invalid account number"][i % 4] : null,
  }
})

export const userOf = (id) => NAMES[id]
