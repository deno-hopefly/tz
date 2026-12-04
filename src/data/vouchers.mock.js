// Temporary mock data - replaced by API calls when backend is ready.
import { USERS } from "./mock"

const ago = (min) => new Date(Date.now() - min * 60000).toISOString()

export const VOUCHER_CATEGORIES = ["Shopping", "Entertainment", "Gaming", "App stores", "Food"]

/** Brands in the catalog. commission = discount TizoPay gets from the partner. */
export const VOUCHER_BRANDS = [
  { id: "amazon", name: "Amazon", category: "Shopping", country: "UAE, India", aggregator: "Reloadly", commission: 3.5, successRate: 99.2, avgSecs: 3, orders24h: 312, enabled: true, denominations: [25, 50, 100, 200] },
  { id: "noon", name: "Noon", category: "Shopping", country: "UAE", aggregator: "Reloadly", commission: 5.0, successRate: 98.8, avgSecs: 4, orders24h: 140, enabled: true, denominations: [50, 100, 250] },
  { id: "netflix", name: "Netflix", category: "Entertainment", country: "Global", aggregator: "Tango Card", commission: 2.5, successRate: 99.6, avgSecs: 2, orders24h: 205, enabled: true, denominations: [15, 30, 60] },
  { id: "spotify", name: "Spotify", category: "Entertainment", country: "Global", aggregator: "Tango Card", commission: 3.0, successRate: 99.1, avgSecs: 3, orders24h: 88, enabled: true, denominations: [10, 30, 60] },
  { id: "playstation", name: "PlayStation Store", category: "Gaming", country: "Global", aggregator: "Reloadly", commission: 2.0, successRate: 86.3, avgSecs: 21, orders24h: 97, enabled: true, denominations: [10, 20, 50, 100] },
  { id: "steam", name: "Steam", category: "Gaming", country: "Global", aggregator: "Reloadly", commission: 2.2, successRate: 98.4, avgSecs: 4, orders24h: 120, enabled: true, denominations: [20, 50, 100] },
  { id: "apple", name: "Apple Gift Card", category: "App stores", country: "UAE, US", aggregator: "Tango Card", commission: 1.5, successRate: 99.7, avgSecs: 2, orders24h: 260, enabled: true, denominations: [25, 50, 100] },
  { id: "google-play", name: "Google Play", category: "App stores", country: "India, US", aggregator: "Tango Card", commission: 1.8, successRate: 99.3, avgSecs: 2, orders24h: 230, enabled: true, denominations: [10, 25, 50] },
  { id: "talabat", name: "Talabat", category: "Food", country: "UAE", aggregator: "Direct", commission: 6.0, successRate: 0, avgSecs: 0, orders24h: 0, enabled: false, note: "Out of stock at partner", denominations: [50, 100] },
]

const STATUS = ["Delivered", "Delivered", "Delivered", "Pending", "Delivered", "Failed", "Delivered", "Delivered", "Refunded", "Delivered"]
const FAIL = ["Out of stock at partner", "Partner timeout", "Region not supported"]
const code = (i) => Array.from({ length: 4 }, (_, k) => ((i + 7) * (k + 3) * 2654435761 >>> 0).toString(36).slice(-4).toUpperCase()).join("-")

export const VOUCHER_ORDERS = Array.from({ length: 52 }, (_, i) => {
  const user = USERS[(i * 5 + 4) % USERS.length]
  const b = VOUCHER_BRANDS.filter((x) => x.enabled)[(i * 3) % 8]
  const status = b.id === "playstation" && i % 2 ? "Pending" : STATUS[i % STATUS.length]
  const amount = b.denominations[i % b.denominations.length]
  const qty = i % 7 === 0 ? 2 : 1
  const total = amount * qty
  return {
    id: `VCH-${String(410300 + i)}`,
    userId: user.id,
    userName: user.name,
    providerId: b.id,
    brand: b.name,
    category: b.category,
    amount: total,
    unit: amount,
    qty,
    currency: "USD",
    paidUsd: total,
    commission: Math.round(total * b.commission) / 100,
    status,
    code: status === "Delivered" || status === "Refunded" ? code(i) : null,
    redeemed: status === "Delivered" && i % 3 === 0,
    recipient: i % 4 === 1 ? `${["sam", "nina", "arjun"][i % 3]}@mail.com` : null,
    providerRef: status === "Failed" ? null : `${b.aggregator.split(" ")[0].toUpperCase()}-${(i * 977 + 31000)}`,
    failureReason: status === "Failed" ? FAIL[i % FAIL.length] : null,
    createdAt: ago(status === "Pending" ? 8 + i * 2 : i * 61 + 5),
    refundedAt: status === "Refunded" ? ago(i * 61 - 20) : null,
  }
})
