// Temporary mock data - replaced by API calls when backend is ready.
import { USERS } from "./mock"

const ago = (min) => new Date(Date.now() - min * 60000).toISOString()
const ahead = (days) => new Date(Date.now() + days * 86400000).toISOString()

export const HOTEL_SUPPLIERS = [
  { id: "hotelbeds", name: "Hotelbeds", category: "Bed bank", country: "Global", aggregator: "API", commission: 8.0, successRate: 98.2, avgSecs: 7, orders24h: 58, enabled: true },
  { id: "expedia", name: "Expedia Rapid", category: "OTA", country: "Global", aggregator: "API", commission: 6.5, successRate: 99.0, avgSecs: 5, orders24h: 74, enabled: true },
  { id: "booking", name: "Booking.com Affiliate", category: "OTA", country: "Global", aggregator: "API", commission: 5.0, successRate: 97.4, avgSecs: 8, orders24h: 41, enabled: true },
  { id: "tbo", name: "TBO Holidays", category: "Bed bank", country: "India, UAE", aggregator: "API", commission: 9.0, successRate: 87.5, avgSecs: 22, orders24h: 26, enabled: true },
]
export const CITIES = ["Dubai", "Abu Dhabi", "Mumbai", "Goa", "London", "Singapore"]
const HOTELS = [
  ["Atlantis The Palm", "Dubai", 520], ["Rove Downtown", "Dubai", 110], ["Emirates Palace", "Abu Dhabi", 640],
  ["Taj Mahal Palace", "Mumbai", 380], ["W Goa", "Goa", 290], ["The Savoy", "London", 720], ["Marina Bay Sands", "Singapore", 610], ["ibis Al Barsha", "Dubai", 70],
]
const STATUS = ["Confirmed", "Confirmed", "Completed", "Pending", "Confirmed", "Cancelled", "Confirmed", "Failed", "Completed", "Refunded"]

export const HOTEL_ORDERS = Array.from({ length: 40 }, (_, i) => {
  const user = USERS[(i * 5 + 2) % USERS.length]
  const s = HOTEL_SUPPLIERS[(i * 3) % HOTEL_SUPPLIERS.length]
  const [hotel, city, rate] = HOTELS[i % HOTELS.length]
  const status = s.id === "tbo" && i % 2 ? "Pending" : STATUS[i % STATUS.length]
  const nights = 1 + (i % 5)
  const rooms = i % 6 === 0 ? 2 : 1
  const total = rate * nights * rooms
  const past = status === "Completed"
  return {
    id: `HTL-${String(530100 + i)}`,
    userId: user.id, userName: user.name,
    providerId: s.id, supplier: s.name,
    hotel, city, nights, rooms, guests: rooms * 2,
    checkIn: past ? ago(60 * 24 * (8 + i)) : ahead(2 + (i % 30)),
    checkOut: past ? ago(60 * 24 * (8 + i - nights)) : ahead(2 + (i % 30) + nights),
    freeCancelUntil: past ? null : ahead(i % 30),
    confirmation: ["Failed", "Pending"].includes(status) ? null : `HB${(i * 7919 + 100000)}`,
    amount: total, currency: "USD", paidUsd: total,
    commission: Math.round(total * s.commission) / 100,
    status,
    providerRef: status === "Failed" ? null : `${s.id.toUpperCase()}-${41000 + i * 17}`,
    failureReason: status === "Failed" ? "Room sold out at confirmation" : null,
    createdAt: ago(status === "Pending" ? 15 + i * 5 : i * 97 + 11),
    refundedAt: status === "Refunded" ? ago(i * 97 - 30) : null,
  }
})
