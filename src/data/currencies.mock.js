// Temporary mock data - replaced by API calls when backend is ready.

export const CAPABILITIES = [
  { key: "hold", label: "Hold", hint: "Users can have a wallet in it" },
  { key: "deposit", label: "Deposit" },
  { key: "withdraw", label: "Withdraw" },
  { key: "swap", label: "Swap" },
  { key: "card", label: "Card spend" },
]

export const CURRENCY_LIST = [
  { code: "USD", name: "US Dollar", type: "Fiat", symbol: "$", decimals: 2, networks: ["SWIFT", "ACH"], wallets: 24, balance: 512400, caps: { hold: true, deposit: true, withdraw: true, swap: true, card: true } },
  { code: "EUR", name: "Euro", type: "Fiat", symbol: "€", decimals: 2, networks: ["SEPA", "SWIFT"], wallets: 16, balance: 98120, caps: { hold: true, deposit: true, withdraw: true, swap: true, card: true } },
  { code: "AED", name: "UAE Dirham", type: "Fiat", symbol: "د.إ", decimals: 2, networks: ["UAEFTS"], wallets: 9, balance: 220500, caps: { hold: true, deposit: true, withdraw: true, swap: true, card: false } },
  { code: "INR", name: "Indian Rupee", type: "Fiat", symbol: "₹", decimals: 2, networks: ["IMPS", "UPI"], wallets: 8, balance: 4120000, caps: { hold: true, deposit: true, withdraw: false, swap: true, card: false } },
  { code: "GBP", name: "British Pound", type: "Fiat", symbol: "£", decimals: 2, networks: ["FPS"], wallets: 0, balance: 0, caps: { hold: false, deposit: false, withdraw: false, swap: false, card: false } },
  { code: "USDT", name: "Tether", type: "Crypto", symbol: "₮", decimals: 6, networks: ["TRC20", "ERC20"], wallets: 20, balance: 2696561, caps: { hold: true, deposit: true, withdraw: true, swap: true, card: false } },
  { code: "USDC", name: "USD Coin", type: "Crypto", symbol: "USDC", decimals: 6, networks: ["ERC20", "Polygon"], wallets: 3, balance: 41200, caps: { hold: true, deposit: true, withdraw: false, swap: true, card: false } },
]

/** Rates against USD (1 unit = x USD). markup = TizoPay spread on swaps, %. */
export const RATES = [
  { pair: "USD/EUR", base: "USD", quote: "EUR", mid: 0.9254, markup: 0.8, source: "Wise", swaps24h: 182400 },
  { pair: "USD/AED", base: "USD", quote: "AED", mid: 3.6725, markup: 0.5, source: "Wise", swaps24h: 96300 },
  { pair: "USD/INR", base: "USD", quote: "INR", mid: 84.12, markup: 1.0, source: "Wise", swaps24h: 141900 },
  { pair: "USD/USDT", base: "USD", quote: "USDT", mid: 1.0002, markup: 0.3, source: "Binance", swaps24h: 402800 },
  { pair: "USD/USDC", base: "USD", quote: "USDC", mid: 0.9998, markup: 0.3, source: "Coinbase", swaps24h: 22600 },
  { pair: "EUR/AED", base: "EUR", quote: "AED", mid: 3.9685, markup: 0.8, source: "Wise", swaps24h: 18200 },
  { pair: "EUR/INR", base: "EUR", quote: "INR", mid: 90.9, markup: 1.0, source: "Wise", swaps24h: 12700 },
]
