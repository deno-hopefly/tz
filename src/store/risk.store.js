import { create } from "zustand"
import { RISK_ALERTS } from "@/data/risk.mock"

/** TEMPORARY mock store (replaced by React Query + API). */
export const useRiskStore = create((set) => ({
  alerts: RISK_ALERTS,
  update: (id, fn) => set((s) => ({ alerts: s.alerts.map((a) => (a.id === id ? { ...a, ...fn(a) } : a)) })),
}))
