import { create } from "zustand"
import { VOUCHER_BRANDS, VOUCHER_ORDERS } from "@/data/vouchers.mock"

/** TEMPORARY mock store (replaced by React Query + API). */
export const useVouchersStore = create((set) => ({
  orders: VOUCHER_ORDERS,
  brands: VOUCHER_BRANDS,
  updateOrder: (id, data) => set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...data } : o)) })),
  updateBrand: (id, data) => set((s) => ({ brands: s.brands.map((b) => (b.id === id ? { ...b, ...data } : b)) })),
}))
