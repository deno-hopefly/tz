// Temporary per-user detail data (deterministic from the user id).
const n = (id) => Number(String(id).replace(/\D/g, "")) % 1000
const ago = (h) => new Date(Date.now() - h * 3600000).toISOString()

const TXN_TYPES = [
  ["Card Top-up", 1, "Wallet → Personal Card"],
  ["Deposit", 1, "USDT · TRC20"],
  ["Withdrawal", -1, "To bank ••4410"],
  ["Card Payment", -1, "Amazon"],
  ["Flight Booking", -1, "DEL → DXB · Emirates"],
  ["Mobile Recharge", -1, "Airtel prepaid"],
  ["Voucher Purchase", -1, "Netflix gift card"],
  ["Hotel Booking", -1, "Marriott Dubai · 2 nights"],
  ["Cashback", 1, "Rewards"],
  ["Transfer In", 1, "From Emily Rose"],
]
const TXN_STATUS = ["Completed", "Completed", "Completed", "Completed", "Pending", "Failed"]

export function getUserDetail(user) {
  const s = n(user.id)
  const frozen = user.status !== "Active"

  const wallets = user.wallets.map((cur, i) => ({
    currency: cur,
    name: { USD: "US Dollar", USDT: "Tether (TRC20)", EUR: "Euro", INR: "Indian Rupee" }[cur],
    balance: i === 0 ? user.balance : Math.round(((s * (i + 3) * 431) % 9000) * 100) / 100,
    available: i === 0 ? Math.max(0, user.balance - 45) : Math.round(((s * (i + 3) * 431) % 9000) * 90) / 100,
    status: frozen ? "Frozen" : "Active",
    address: cur === "USDT" ? `TXa9${s}F3kQ8mZ2vR7pL1nB6cD4eW0yH` : null,
  }))

  const cardNames = ["Personal Card", "Travel Card", "Shopping Card"]
  const cards = Array.from({ length: user.cards }, (_, i) => ({
    id: `CRD-${7700 + s + i}`,
    name: cardNames[i],
    last4: String(4829 + s * 7 + i * 911).slice(-4),
    tier: i === 0 ? "Gold" : "Silver",
    balance: Math.round(((s + 1) * (i + 2) * 517) % 5000),
    limit: [5000, 2000, 3000][i],
    spent: [1250, 530, 1200][i],
    status: user.status === "Blocked" ? "Locked" : i === 1 && s % 2 ? "Frozen" : "Active",
    expiry: `${String((s % 12) + 1).padStart(2, "0")}/${29 + i}`,
  }))

  const transactions = Array.from({ length: 23 }, (_, i) => {
    const [type, sign, desc] = TXN_TYPES[(s + i * 3) % TXN_TYPES.length]
    return {
      id: `TXN-${88231 - i * 13 - s}`,
      type,
      description: desc,
      amount: sign * (Math.round(((s + 7) * (i + 3) * 97) % 120000) / 100 + 5),
      currency: type === "Deposit" ? "USDT" : "USD",
      status: TXN_STATUS[(s + i) % TXN_STATUS.length],
      date: ago(i * 9 + (s % 5)),
    }
  })

  const devices = [
    { id: 1, name: user.device, ip: `103.21.${s % 255}.14`, location: `${user.country}`, lastActive: user.lastLogin, current: true },
    { id: 2, name: "Chrome · macOS", ip: `49.36.${(s * 3) % 255}.201`, location: user.country, lastActive: ago(52) },
    { id: 3, name: "Safari · iPad", ip: `152.58.${(s * 7) % 255}.9`, location: "Dubai, UAE", lastActive: ago(240) },
  ]

  const kyc = {
    status: user.kyc,
    docType: ["Passport", "National ID", "Driving licence"][s % 3],
    docNumber: `P${String(48120000 + s * 1311).slice(0, 8)}`,
    submitted: user.kycSubmitted,
    matchScore: 72 + ((s * 7) % 28),
    documents: ["Front side", "Back side", "Selfie"],
    history: kycHistory(user),
  }

  const activity = [
    { title: "Logged in", text: `${user.device} · ${devices[0].ip}`, time: user.lastLogin, tone: "neutral", by: "user" },
    { title: "Card top-up of $500.00", text: "Wallet → Personal Card", time: ago(30), tone: "success", by: "user" },
    ...(user.status === "Frozen" ? [{ title: "Wallet frozen", text: "Reason: Suspicious transaction activity · by Rahul Verma", time: ago(48), tone: "info", by: "admin" }] : []),
    ...(user.status === "Blocked" ? [{ title: "User blocked", text: "Reason: Suspected fraud · by Rahul Verma", time: ago(50), tone: "danger", by: "admin" }] : []),
    { title: "Password changed", text: "From mobile app", time: ago(24 * 6), tone: "warning", by: "user" },
    { title: "2FA enabled", text: "Authenticator app", time: ago(24 * 30), tone: "success", by: "user" },
    { title: "Account created", text: `Signed up from ${user.country}`, time: user.joined, tone: "neutral", by: "user" },
  ]

  const notes = [
    { id: 1, text: "User called support about a delayed refund. Confirmed refund was processed.", by: "Anita (Support)", time: ago(72) },
  ]

  const totalSpent = transactions.filter((t) => t.amount < 0 && t.status === "Completed").reduce((a, t) => a - t.amount, 0)

  return {
    wallets, cards, transactions, devices, kyc, activity, notes,
    stats: { totalSpent, rewardPoints: 1200 + s * 37, referrals: s % 6 },
    risk: user.status === "Blocked" ? "High" : user.status === "Frozen" || user.kyc === "Rejected" ? "Medium" : "Low",
  }
}

const REVIEW_TEXT = {
  approve: ["KYC approved", "success"],
  reject: ["KYC rejected", "danger"],
  resubmit: ["Resubmission requested", "info"],
}
const REASON_TEXT = {
  blurred: "Document image is blurred", expired: "Document expired", mismatch: "Name / DOB does not match",
  selfie: "Selfie does not match the document", edited: "Document looks edited", unsupported: "Unsupported document type", other: "Other",
}

function kycHistory(user) {
  const submitted = { title: "KYC submitted", text: "Documents + selfie uploaded from mobile app", time: user.kycSubmitted, tone: "info" }
  const later = (h) => new Date(new Date(user.kycSubmitted).getTime() + h * 3600000).toISOString()

  // decision made in this session (mock store)
  if (user.kycReview) {
    const r = user.kycReview
    const [title, tone] = REVIEW_TEXT[r.decision]
    const why = [r.reason && `Reason: ${REASON_TEXT[r.reason]}`, r.note, `by ${r.by}`].filter(Boolean).join(" · ")
    return [{ title, text: why, time: r.at, tone }, submitted]
  }
  if (user.kyc === "Approved") return [{ title: "KYC approved", text: "Auto-check passed · by Priya (Compliance)", time: later(2), tone: "success" }, submitted]
  if (user.kyc === "Rejected") return [{ title: "KYC rejected", text: "Reason: Document image is blurred · by Priya (Compliance)", time: later(3), tone: "danger" }, submitted]
  return [submitted]
}
