// Temporary mock data - replaced by API calls when backend is ready.

/**
 * kind: "fee" = charged to the user, "commission" = earned from a partner.
 * percent (%), fixed ($), min / max ($, null = none). revenue = this month ($).
 */
export const FEE_GROUPS = ["Withdrawals", "Deposits", "Transfers & swap", "Cards", "Partner commission"]

export const FEES = [
  { id: "wd-bank", group: "Withdrawals", name: "Bank withdrawal", hint: "SWIFT / local bank", kind: "fee", percent: 1, fixed: 0, min: 2, max: 50, revenue: 18420, volume: 1842000 },
  { id: "wd-trc", group: "Withdrawals", name: "Crypto withdrawal · TRC20", hint: "USDT on Tron", kind: "fee", percent: 0, fixed: 1, min: null, max: null, revenue: 6210, volume: 2310000 },
  { id: "wd-erc", group: "Withdrawals", name: "Crypto withdrawal · ERC20", hint: "USDT on Ethereum (gas)", kind: "fee", percent: 0, fixed: 8, min: null, max: null, revenue: 3840, volume: 690000 },
  { id: "dep-card", group: "Deposits", name: "Card deposit", hint: "Visa / Mastercard top-up", kind: "fee", percent: 2.5, fixed: 0.3, min: null, max: null, revenue: 22950, volume: 905000 },
  { id: "dep-bank", group: "Deposits", name: "Bank deposit", hint: "Free to encourage bank top-ups", kind: "fee", percent: 0, fixed: 0, min: null, max: null, revenue: 0, volume: 3120000 },
  { id: "dep-crypto", group: "Deposits", name: "Crypto deposit", hint: "USDT TRC20 / ERC20", kind: "fee", percent: 0, fixed: 0, min: null, max: null, revenue: 0, volume: 2840000 },
  { id: "p2p", group: "Transfers & swap", name: "TizoPay to TizoPay", hint: "Send to another user", kind: "fee", percent: 0, fixed: 0, min: null, max: null, revenue: 0, volume: 1460000 },
  { id: "swap", group: "Transfers & swap", name: "Currency swap", hint: "Spread on the mid-market rate", kind: "fee", percent: 0.8, fixed: 0, min: 0.5, max: null, revenue: 14380, volume: 1797000 },
  { id: "card-issue", group: "Cards", name: "Virtual card issuance", hint: "One time, per card", kind: "fee", percent: 0, fixed: 5, min: null, max: null, revenue: 2140, volume: null },
  { id: "card-physical", group: "Cards", name: "Physical card issuance", hint: "Includes delivery", kind: "fee", percent: 0, fixed: 15, min: null, max: null, revenue: 1665, volume: null },
  { id: "card-fx", group: "Cards", name: "Card FX", hint: "Payments in another currency", kind: "fee", percent: 1.5, fixed: 0, min: null, max: null, revenue: 9870, volume: 658000 },
  { id: "card-intl", group: "Cards", name: "Card international", hint: "Merchant outside user's country", kind: "fee", percent: 0.5, fixed: 0, min: null, max: null, revenue: 3290, volume: 658000 },
  { id: "com-recharge", group: "Partner commission", name: "Mobile recharge & bills", hint: "Paid by the aggregator", kind: "commission", percent: 2, fixed: 0, min: null, max: null, revenue: 4120, volume: 206000 },
  { id: "com-voucher", group: "Partner commission", name: "Gift vouchers", hint: "Paid by the voucher partner", kind: "commission", percent: 4, fixed: 0, min: null, max: null, revenue: 5360, volume: 134000 },
  { id: "com-travel", group: "Partner commission", name: "Flights", hint: "Per booking", kind: "commission", percent: 0, fixed: 6, min: null, max: null, revenue: 3060, volume: 412000 },
  { id: "com-hotel", group: "Partner commission", name: "Hotels", hint: "Of booking value", kind: "commission", percent: 7, fixed: 0, min: null, max: null, revenue: 7840, volume: 112000 },
]

/** Fee for an amount, honouring min / max. */
export const feeFor = (f, amount) => {
  let v = (amount * f.percent) / 100 + f.fixed
  if (f.min != null) v = Math.max(v, f.min)
  if (f.max != null) v = Math.min(v, f.max)
  return Math.round(v * 100) / 100
}

/** "1% + $0.30 · min $2 · max $50" */
export const describeFee = (f) => {
  const parts = []
  if (f.percent) parts.push(`${f.percent}%`)
  if (f.fixed) parts.push(`$${f.fixed.toFixed(2)}`)
  let s = parts.length ? parts.join(" + ") : "Free"
  if (f.min != null) s += ` · min $${f.min}`
  if (f.max != null) s += ` · max $${f.max}`
  return s
}
