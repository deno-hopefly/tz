import { create } from "zustand"
import { CURRENCY_LIST, RATES } from "@/data/currencies.mock"

const now = () => new Date().toISOString()

/** TEMPORARY mock store (replaced by React Query + API / websocket for rates). */
export const useCurrenciesStore = create((set) => ({
  currencies: CURRENCY_LIST,
  rates: RATES.map((r) => ({ ...r, prev: r.mid, updatedAt: now() })),
  setCap: (code, cap, on) => set((s) => ({ currencies: s.currencies.map((c) => (c.code === code ? { ...c, caps: { ...c.caps, [cap]: on } } : c)) })),
  addCurrency: (c) => set((s) => ({ currencies: [...s.currencies, c] })),
  setMarkup: (pair, markup) => set((s) => ({ rates: s.rates.map((r) => (r.pair === pair ? { ...r, markup } : r)) })),
  /** mock price feed: small random move */
  tick: () => set((s) => ({
    rates: s.rates.map((r) => {
      const mid = +(r.mid * (1 + (Math.random() - 0.5) * 0.0012)).toFixed(r.mid > 10 ? 3 : 5)
      return { ...r, prev: r.mid, mid, updatedAt: now() }
    }),
  })),
}))
