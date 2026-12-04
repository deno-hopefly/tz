import { USERS } from "./mock"

export const REQUIRED_CONFIRMATIONS = { TRC20: 20, ERC20: 12, BEP20: 15 }
const NETWORKS = ["TRC20", "ERC20", "BEP20"]
const BANKS = ["HDFC Bank", "Chase", "Barclays", "Emirates NBD", "DBS Bank"]
const ISSUES = ["Amount does not match the request", "Reference code missing", "Sender name does not match the user"]
const ago = (h) => new Date(Date.now() - h * 3600000).toISOString()

// method: crypto (auto after confirmations) | bank (manual review when it doesn't match) | card (gateway, instant)
const PLAN = [
  ["crypto", "Completed"], ["bank", "Needs review"], ["card", "Completed"], ["crypto", "Confirming"],
  ["bank", "Completed"], ["crypto", "Completed"], ["card", "Failed"], ["bank", "Needs review"],
  ["crypto", "Confirming"], ["bank", "Expired"], ["card", "Completed"], ["crypto", "Completed"],
]

export const DEPOSITS = Array.from({ length: 48 }, (_, i) => {
  const [method, status] = PLAN[i % PLAN.length]
  const user = USERS[(i * 11 + 2) % USERS.length]
  const expected = Math.round((150 + ((i * 613) % 6000)) * 100) / 100
  const issue = status === "Needs review" ? ISSUES[i % ISSUES.length] : null
  const received = issue === ISSUES[0] ? Math.round(expected * 0.92 * 100) / 100 : expected
  const network = NETWORKS[i % 3]
  const required = REQUIRED_CONFIRMATIONS[network]

  return {
    id: `DP-${71844 - i * 3}`,
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    kyc: user.kyc,
    method,
    currency: method === "crypto" ? "USDT" : "USD",
    expected,
    received,
    fee: method === "card" ? Math.round(expected * 0.025 * 100) / 100 : 0,
    status,
    createdAt: ago(i * 2.3 + 0.2),
    issue,
    reference: `TZP${(90210 + i * 17).toString(36).toUpperCase()}`,
    source:
      method === "crypto"
        ? {
            network,
            from: `T${(i * 97531 + 11).toString(36).toUpperCase()}x9Lp2Qm7vR4kN8dW${i}`,
            txHash: `0x${(i * 2246822519).toString(16)}c7e1b9a4d2f8${i}b03`,
            confirmations: status === "Confirming" ? Math.min(required - 1, 3 + ((i * 5) % required)) : required,
            required,
          }
        : method === "bank"
          ? { bank: BANKS[i % BANKS.length], sender: issue === ISSUES[2] ? "Global Traders LLC" : user.name, account: `••••${String(2201 + i * 29).slice(-4)}`, referenceSent: issue === ISSUES[1] ? null : `TZP${(90210 + i * 17).toString(36).toUpperCase()}` }
          : { brand: ["Visa", "Mastercard"][i % 2], last4: String(4242 + i * 13).slice(-4), gatewayRef: `pi_${(i * 777777).toString(36)}`, failure: status === "Failed" ? "Card declined (insufficient funds)" : null },
  }
})
