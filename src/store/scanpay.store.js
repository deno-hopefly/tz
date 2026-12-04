import { create } from "zustand"
import { QR_DISPUTES, QR_MERCHANTS, QR_PAYMENTS } from "@/data/scanpay.mock"

const patch = (list, id, data) => list.map((x) => (x.id === id ? { ...x, ...data } : x))

/** TEMPORARY mock store (replaced by React Query + API). */
export const useScanPayStore = create((set) => ({
  orders: QR_PAYMENTS,
  merchants: QR_MERCHANTS,
  disputes: QR_DISPUTES,
  updateOrder: (id, data) => set((s) => ({ orders: patch(s.orders, id, data) })),
  updateMerchant: (id, data) => set((s) => ({ merchants: patch(s.merchants, id, data) })),
  updateDispute: (id, data) => set((s) => ({ disputes: patch(s.disputes, id, data) })),
}))
