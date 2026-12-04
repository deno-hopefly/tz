import { create } from "zustand"

/** TEMPORARY mock store factory for service modules (orders + providers). Replaced by React Query + API. */
export const createServiceStore = (orders, providers) =>
  create((set) => ({
    orders,
    providers,
    updateOrder: (id, data) => set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...data } : o)) })),
    updateProvider: (id, data) => set((s) => ({ providers: s.providers.map((p) => (p.id === id ? { ...p, ...data } : p)) })),
  }))

/** Mock "check status with provider": result decided by the last digit of the id. */
export const mockRetry = (success) => async (o) => {
  await new Promise((r) => setTimeout(r, 900))
  const n = Number(o.id.slice(-1))
  return n % 3 === 0 ? null : n % 3 === 1 ? { status: success, providerRef: `REF${Date.now().toString(36).toUpperCase()}` } : { status: "Failed", failureReason: "Provider timeout" }
}
