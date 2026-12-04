import { create } from "zustand"
import { DEPOSITS } from "@/data/deposits.mock"

/** TEMPORARY mock store (replaced by React Query + API). */
export const useDepositsStore = create((set) => ({
  deposits: DEPOSITS,
  update: (id, data) => set((s) => ({ deposits: s.deposits.map((d) => (d.id === id ? { ...d, ...data } : d)) })),
}))
