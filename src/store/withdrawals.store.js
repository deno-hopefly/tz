import { create } from "zustand"
import { WITHDRAWALS } from "@/data/withdrawals.mock"

/** TEMPORARY mock store (replaced by React Query + API). */
export const useWithdrawalsStore = create((set) => ({
  withdrawals: WITHDRAWALS,
  update: (id, fn) => set((s) => ({ withdrawals: s.withdrawals.map((w) => (w.id === id ? { ...w, ...fn(w) } : w)) })),
}))

export const NEEDS_ACTION = ["Pending review", "Awaiting 2nd approval"]
