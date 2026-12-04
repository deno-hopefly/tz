import { create } from "zustand"
import { APPROVALS } from "@/data/approvals.mock"

/** TEMPORARY mock store (replaced by React Query + API). */
export const useApprovalsStore = create((set) => ({
  requests: APPROVALS,
  add: (req) =>
    set((s) => ({
      requests: [{ id: `APR-${3400 + s.requests.length}`, status: "Pending", createdAt: new Date().toISOString(), decidedBy: null, decidedAt: null, decisionNote: null, ...req }, ...s.requests],
    })),
  decide: (id, data) => set((s) => ({ requests: s.requests.map((r) => (r.id === id ? { ...r, ...data, decidedAt: new Date().toISOString() } : r)) })),
}))
