// Temporary mock data - replaced by API calls when backend is ready.
import { USERS } from "./mock"

const ago = (min) => new Date(Date.now() - min * 60000).toISOString()
const ahead = (days) => new Date(Date.now() + days * 86400000).toISOString()

export const AIRLINES = [
  { id: "ek", name: "Emirates", category: "Full service", country: "UAE", aggregator: "Amadeus", commission: 1.5, successRate: 99.0, avgSecs: 11, orders24h: 64, enabled: true },
  { id: "fz", name: "flydubai", category: "Low cost", country: "UAE", aggregator: "TBO", commission: 2.0, successRate: 97.6, avgSecs: 9, orders24h: 48, enabled: true },
  { id: "g9", name: "Air Arabia", category: "Low cost", country: "UAE", aggregator: "TBO", commission: 2.2, successRate: 96.9, avgSecs: 10, orders24h: 37, enabled: true },
  { id: "6e", name: "IndiGo", category: "Low cost", country: "India", aggregator: "TBO", commission: 1.8, successRate: 88.4, avgSecs: 24, orders24h: 71, enabled: true },
  { id: "ai", name: "Air India", category: "Full service", country: "India", aggregator: "Amadeus", commission: 1.2, successRate: 98.1, avgSecs: 14, orders24h: 52, enabled: true },
  { id: "ba", name: "British Airways", category: "Full service", country: "UK", aggregator: "Amadeus", commission: 1.0, successRate: 98.7, avgSecs: 13, orders24h: 12, enabled: true },
]
export const CABINS = ["Economy", "Premium economy", "Business"]
const ROUTES = [["DXB", "BOM"], ["DXB", "DEL"], ["DEL", "DXB"], ["BLR", "DXB"], ["DXB", "LHR"], ["AUH", "COK"], ["SHJ", "HYD"], ["BOM", "LHR"]]
const STATUS = ["Confirmed", "Confirmed", "Pending", "Confirmed", "Cancelled", "Confirmed", "Failed", "Confirmed", "Refunded", "Confirmed"]

export const FLIGHT_ORDERS = Array.from({ length: 44 }, (_, i) => {
  const user = USERS[(i * 7 + 5) % USERS.length]
  const a = AIRLINES[(i * 5) % AIRLINES.length]
  const [from, to] = ROUTES[i % ROUTES.length]
  const status = a.id === "6e" && i % 2 ? "Pending" : STATUS[i % STATUS.length]
  const pax = 1 + (i % 3)
  const cabin = CABINS[i % 7 === 0 ? 2 : i % 5 === 0 ? 1 : 0]
  const fare = (cabin === "Business" ? 1450 : cabin === "Premium economy" ? 620 : 180 + ((i * 37) % 260)) * pax
  const roundTrip = i % 3 !== 2
  const total = Math.round(fare * (roundTrip ? 1.85 : 1))
  return {
    id: `FLT-${String(270400 + i)}`,
    userId: user.id, userName: user.name,
    providerId: a.id, airline: a.name,
    from, to, roundTrip, cabin, pax,
    departAt: ahead(3 + (i % 40)),
    returnAt: roundTrip ? ahead(10 + (i % 40)) : null,
    pnr: status === "Failed" || status === "Pending" ? null : ((i + 11) * 2654435761 >>> 0).toString(36).slice(-6).toUpperCase(),
    amount: total, currency: "USD", paidUsd: total,
    commission: Math.round(total * a.commission) / 100,
    status,
    providerRef: status === "Failed" ? null : `${a.aggregator.toUpperCase()}-${88000 + i * 13}`,
    failureReason: status === "Failed" ? ["Fare no longer available", "Ticketing timeout"][i % 2] : null,
    cancelReason: status === "Cancelled" ? "Cancelled by user · refund pending airline" : null,
    createdAt: ago(status === "Pending" ? 12 + i * 4 : i * 83 + 9),
    refundedAt: status === "Refunded" ? ago(i * 83 - 40) : null,
  }
})
