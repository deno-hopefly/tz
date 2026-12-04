import { USERS } from "./mock"

// Card designs from the app UI (Figma): gold / silver / red / yellow / bronze
export const CARD_DESIGNS = ["Gold", "Silver", "Red", "Yellow", "Bronze"]
const NAMES = ["Personal Card", "Travel Card", "Shopping Card", "Business Card", "Savings Card"]
const STATUS = ["Active", "Active", "Active", "Active", "Frozen", "Active", "Locked", "Active", "Terminated", "Active", "Pending activation"]
const MERCHANTS = [
  ["Amazon", "Online payment"], ["Spotify", "Subscription"], ["Starbucks", "In-store purchase"], ["Apple Store", "Device purchase"],
  ["Uber", "Ride fare"], ["Netflix", "Subscription"], ["Walmart", "Grocery shopping"], ["Emirates", "Flight"], ["Booking.com", "Hotel"],
]
const TXN_STATUS = ["Completed", "Completed", "Completed", "Pending", "Completed", "Declined", "Completed"]
const ago = (h) => new Date(Date.now() - h * 3600000).toISOString()

export const CARDS = Array.from({ length: 46 }, (_, i) => {
  const user = USERS[(i * 5 + 1) % USERS.length]
  const monthly = [5000, 2000, 3000, 10000, 20000][i % 5]
  const status = STATUS[i % STATUS.length]
  const spentMonth = status === "Pending activation" ? 0 : Math.round(monthly * (((i * 37) % 90) / 100) * 100) / 100
  return {
    id: `CRD-${7700 + i * 7}`,
    userId: user.id,
    userName: user.name,
    name: NAMES[i % NAMES.length],
    design: CARD_DESIGNS[i % CARD_DESIGNS.length],
    type: i % 6 === 3 ? "Physical" : "Virtual",
    network: i % 3 === 0 ? "Mastercard" : "Visa",
    last4: String(4829 + i * 911).slice(-4),
    expiry: `${String((i % 12) + 1).padStart(2, "0")}/${29 + (i % 3)}`,
    currency: "USD",
    balance: status === "Terminated" ? 0 : Math.round(((i * 7919) % 12000) * 100) / 100 / 1,
    status,
    isDefault: i % 4 === 0,
    issuedAt: ago(24 * (20 + ((i * 13) % 300))),
    lastUsed: status === "Pending activation" ? null : ago((i * 5) % 90),
    limits: {
      daily: { limit: Math.round(monthly / 4), spent: Math.round(spentMonth / 12) },
      weekly: { limit: Math.round(monthly / 2), spent: Math.round(spentMonth / 3) },
      monthly: { limit: monthly, spent: spentMonth },
    },
    controls: {
      online: i % 7 !== 2,
      international: i % 3 !== 1,
      inStore: true,
      recurring: i % 5 !== 3,
      contactless: i % 4 !== 2,
    },
    fees: { conversion: 1.5, international: 0.5 },
    transactions: status === "Pending activation" ? [] : Array.from({ length: 9 + (i % 6) }, (_, k) => {
      const [merchant, desc] = MERCHANTS[(i + k * 2) % MERCHANTS.length]
      const topup = k % 5 === 1
      return {
        id: `CTX-${30000 + i * 40 + k}`,
        merchant: topup ? "Card top-up" : merchant,
        description: topup ? "From wallet" : desc,
        amount: topup ? 500 : Math.round((5 + ((i + 3) * (k + 7) * 13) % 420) * 100) / 100,
        direction: topup ? "in" : "out",
        status: topup ? "Completed" : TXN_STATUS[(i + k) % TXN_STATUS.length],
        country: k % 4 === 0 ? "United Kingdom" : user.country,
        date: ago(k * 11 + (i % 7)),
      }
    }),
  }
})

// Reports sent from the app: "Report a Card Issue"
export const ISSUE_CATEGORIES = [
  "Unauthorized transaction", "Payment declined", "Card top-up issue", "Refund not received",
  "Card not working", "Duplicate transaction", "Card security issue", "Other card issue",
]
const SUBJECTS = {
  "Unauthorized transaction": "I don't recognise this payment",
  "Payment declined": "Card declined at checkout",
  "Card top-up issue": "Top-up deducted but not on card",
  "Refund not received": "Merchant refund missing after 10 days",
  "Card not working": "Card not accepted online",
  "Duplicate transaction": "Charged twice for one order",
  "Card security issue": "I think my card details leaked",
  "Other card issue": "Can't change card name",
}
const ISSUE_STATUS = ["Open", "Open", "In review", "Resolved", "Open", "In review", "Resolved", "Open"]

export const CARD_ISSUES = Array.from({ length: 14 }, (_, i) => {
  const card = CARDS[(i * 3) % CARDS.length]
  const category = ISSUE_CATEGORIES[i % ISSUE_CATEGORIES.length]
  const txn = card.transactions.find((t) => t.direction === "out")
  return {
    id: `CIR-${1200 + i}`,
    cardId: card.id,
    userId: card.userId,
    userName: card.userName,
    category,
    subject: SUBJECTS[category],
    description: "Hi, I noticed this on my card today. Please check and help me as soon as possible. Thank you.",
    transaction: ["Card security issue", "Card not working", "Other card issue"].includes(category) ? null : txn,
    attachment: i % 3 === 0 ? "screenshot.png" : null,
    status: ISSUE_STATUS[i % ISSUE_STATUS.length],
    priority: ["Unauthorized transaction", "Card security issue"].includes(category) ? "High" : i % 3 === 0 ? "Medium" : "Low",
    createdAt: ago(i * 6 + 1),
    resolution: ISSUE_STATUS[i % ISSUE_STATUS.length] === "Resolved" ? "Merchant confirmed the charge. Explained to the user." : null,
  }
})
