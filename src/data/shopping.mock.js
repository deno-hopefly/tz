// Temporary mock data - replaced by API calls when backend is ready.
import { USERS } from "./mock"

const ago = (min) => new Date(Date.now() - min * 60000).toISOString()

export const MERCHANTS = [
  { id: "sharaf", name: "Sharaf DG", category: "Electronics", country: "UAE", aggregator: "Direct", commission: 4.0, successRate: 97.8, avgSecs: 3, orders24h: 38, enabled: true },
  { id: "croma", name: "Croma", category: "Electronics", country: "India", aggregator: "Direct", commission: 3.5, successRate: 96.4, avgSecs: 4, orders24h: 44, enabled: true },
  { id: "namshi", name: "Namshi", category: "Fashion", country: "UAE", aggregator: "Affiliate API", commission: 8.0, successRate: 98.9, avgSecs: 3, orders24h: 52, enabled: true },
  { id: "myntra", name: "Myntra", category: "Fashion", country: "India", aggregator: "Affiliate API", commission: 7.0, successRate: 89.1, avgSecs: 9, orders24h: 61, enabled: true },
  { id: "carrefour", name: "Carrefour", category: "Groceries", country: "UAE", aggregator: "Direct", commission: 2.5, successRate: 99.3, avgSecs: 2, orders24h: 90, enabled: true },
  { id: "ikea", name: "IKEA", category: "Home", country: "UAE", aggregator: "Direct", commission: 3.0, successRate: 98.0, avgSecs: 4, orders24h: 17, enabled: true },
]
export const SHOP_CATEGORIES = ["Electronics", "Fashion", "Groceries", "Home"]
const PRODUCTS = {
  Electronics: [["AirPods Pro (2nd gen)", 249], ["Samsung Galaxy S24", 899], ["Anker power bank 20,000mAh", 49]],
  Fashion: [["Nike Air Max 270", 160], ["Levi's 511 jeans", 70], ["Ray-Ban Wayfarer", 155]],
  Groceries: [["Weekly grocery basket", 85], ["Fresh fruit box", 32]],
  Home: [["KALLAX shelf unit", 79], ["Bed linen set", 45]],
}
const STATUS = ["Delivered", "Shipped", "Delivered", "Placed", "Pending", "Delivered", "Returned", "Shipped", "Failed", "Delivered", "Cancelled", "Refunded"]
const CARRIERS = ["Aramex", "Delhivery", "Emirates Post", "Blue Dart"]

export const SHOP_ORDERS = Array.from({ length: 48 }, (_, i) => {
  const user = USERS[(i * 3 + 7) % USERS.length]
  const m = MERCHANTS[(i * 5) % MERCHANTS.length]
  const list = PRODUCTS[m.category]
  const [product, price] = list[i % list.length]
  const qty = m.category === "Groceries" ? 1 : 1 + (i % 4 === 0 ? 1 : 0)
  const status = m.id === "myntra" && i % 2 ? "Pending" : STATUS[i % STATUS.length]
  const total = price * qty
  const shipped = ["Shipped", "Delivered", "Returned"].includes(status)
  return {
    id: `SHP-${String(810500 + i)}`,
    userId: user.id, userName: user.name,
    providerId: m.id, merchant: m.name, category: m.category,
    product, qty, items: qty,
    address: `${["Al Barsha", "Bandra West", "JLT", "Koramangala", "Dubai Marina"][i % 5]}, ${m.country === "India" ? "India" : "UAE"}`,
    carrier: shipped ? CARRIERS[i % CARRIERS.length] : null,
    tracking: shipped ? `TRK${(i * 104729 + 5000000)}` : null,
    returnReason: status === "Returned" ? "Wrong size" : null,
    amount: total, currency: "USD", paidUsd: total,
    commission: Math.round(total * m.commission) / 100,
    status,
    providerRef: status === "Failed" ? null : `${m.id.toUpperCase()}-${52000 + i * 9}`,
    failureReason: status === "Failed" ? "Merchant rejected: out of stock" : null,
    createdAt: ago(status === "Pending" ? 9 + i * 3 : i * 71 + 7),
    refundedAt: status === "Refunded" ? ago(i * 71 - 20) : null,
  }
})
