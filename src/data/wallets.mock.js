// Temporary mock data - replaced by API calls when backend is ready.
import { USERS } from "./mock"

const ago = (min) => new Date(Date.now() - min * 60000).toISOString()

export const CURRENCIES = {
  USD: { name: "US Dollar", rate: 1, symbol: "$" },
  USDT: { name: "Tether", rate: 1, symbol: "₮" },
  EUR: { name: "Euro", rate: 1.08, symbol: "€" },
  INR: { name: "Indian Rupee", rate: 0.012, symbol: "₹" },
}
export const toUsd = (amount, cur) => amount * (CURRENCIES[cur]?.rate ?? 1)

const LEDGER = [
  ["Deposit", "in"], ["Card top-up", "out"], ["Transfer to user", "out"], ["Transfer received", "in"],
  ["Withdrawal", "out"], ["Swap", "out"], ["Cashback", "in"], ["Bill payment", "out"],
]

export const USER_WALLETS = USERS.flatMap((u, ui) =>
  u.wallets.map((cur, wi) => {
    const i = ui * 3 + wi
    const scale = cur === "INR" ? 80 : 1
    const balance = Math.round((((i * 7919) % 9000) + 40) * scale * 100) / 100
    const onHold = i % 4 === 0 ? Math.round(balance * 0.15 * 100) / 100 : 0
    let running = balance
    return {
      id: `WAL-${u.id.slice(2)}-${cur}`,
      userId: u.id,
      userName: u.name,
      currency: cur,
      balance,
      onHold,
      status: u.status === "Frozen" || i % 17 === 5 ? "Frozen" : "Active",
      createdAt: u.joined,
      lastActivity: ago((i * 53) % 6000),
      ledger: Array.from({ length: 8 }, (_, k) => {
        const [label, dir] = LEDGER[(i + k) % LEDGER.length]
        const amount = Math.round(((i + 3) * (k + 5) * 17 % 600 + 10) * scale * 100) / 100
        const entry = { id: `LED-${880000 + i * 10 + k}`, label, direction: dir, amount, balanceAfter: Math.round(running * 100) / 100, at: ago(k * 190 + (i % 50)) }
        running = dir === "in" ? running - amount : running + amount
        return entry
      }),
    }
  }),
)

/** Company-owned wallets. `min` = alert threshold. */
export const PLATFORM_WALLETS = [
  { id: "PW-HOT-TRC", name: "Hot wallet · USDT TRC20", kind: "Hot", currency: "USDT", balance: 184250.4, min: 150000, max: 400000, address: "TQ4sV9fN8kz2PLm7xY3qRw5aJb1cHd6EuT" },
  { id: "PW-HOT-ERC", name: "Hot wallet · USDT ERC20", kind: "Hot", currency: "USDT", balance: 62310.75, min: 80000, max: 250000, address: "0x8f2A9c41bE7d0F3a6C12e95D4b7A0e3F1c9D2b84" },
  { id: "PW-COLD", name: "Cold storage · USDT", kind: "Cold", currency: "USDT", balance: 2450000, min: 0, max: null, address: "Multi-sig · 3 of 5 signers" },
  { id: "PW-BANK-USD", name: "Bank float · USD", kind: "Bank", currency: "USD", balance: 512400.12, min: 250000, max: null, address: "Emirates NBD ••••4821" },
  { id: "PW-BANK-EUR", name: "Bank float · EUR", kind: "Bank", currency: "EUR", balance: 98120.5, min: 50000, max: null, address: "Wise Business ••••1190" },
  { id: "PW-CARD", name: "Card issuing float", kind: "Bank", currency: "USD", balance: 141800, min: 100000, max: null, address: "Card processor prefund" },
  { id: "PW-FEES", name: "Fee revenue", kind: "Revenue", currency: "USD", balance: 38921.66, min: 0, max: null, address: "Internal ledger account" },
]
