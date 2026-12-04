import { create } from "zustand"
import { TRANSACTIONS } from "@/data/transactions.mock"

/** TEMPORARY mock store (replaced by React Query + API). */
export const useTransactionsStore = create((set) => ({
  transactions: TRANSACTIONS,
  update: (id, data) => set((s) => ({ transactions: s.transactions.map((t) => (t.id === id ? { ...t, ...data } : t)) })),
  add: (txn) => set((s) => ({ transactions: [txn, ...s.transactions] })),
}))
