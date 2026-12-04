import { create } from "zustand"
import { PLATFORM_WALLETS, USER_WALLETS } from "@/data/wallets.mock"

/** TEMPORARY mock store (replaced by React Query + API). */
export const useWalletsStore = create((set) => ({
  wallets: USER_WALLETS,
  platform: PLATFORM_WALLETS,
  update: (id, fn) => set((s) => ({ wallets: s.wallets.map((w) => (w.id === id ? { ...w, ...fn(w) } : w)) })),
  updatePlatform: (id, fn) => set((s) => ({ platform: s.platform.map((w) => (w.id === id ? { ...w, ...fn(w) } : w)) })),
}))
