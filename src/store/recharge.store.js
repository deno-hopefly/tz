import { create } from "zustand"
import { RECHARGE_ORDERS, RECHARGE_PROVIDERS } from "@/data/recharge.mock"

/** TEMPORARY mock store (replaced by React Query + API). */
export const useRechargeStore = create((set) => ({
  orders: RECHARGE_ORDERS,
  providers: RECHARGE_PROVIDERS,
  updateOrder: (id, data) => set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...data } : o)) })),
  updateProvider: (id, data) => set((s) => ({ providers: s.providers.map((p) => (p.id === id ? { ...p, ...data } : p)) })),
}))
