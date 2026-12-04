import { create } from "zustand"
import { FEES } from "@/data/fees.mock"

/** TEMPORARY mock store (replaced by React Query + API). */
export const useFeesStore = create((set) => ({
  fees: FEES,
  update: (id, data) => set((s) => ({ fees: s.fees.map((f) => (f.id === id ? { ...f, ...data } : f)) })),
}))
