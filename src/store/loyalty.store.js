import { create } from "zustand"
import { EARN_RULES, POINT_ACTIVITY, REWARDS } from "@/data/loyalty.mock"

/** TEMPORARY mock store (replaced by React Query + API). */
export const useLoyaltyStore = create((set) => ({
  rules: EARN_RULES,
  rewards: REWARDS,
  activity: POINT_ACTIVITY,
  updateRule: (id, data) => set((s) => ({ rules: s.rules.map((r) => (r.id === id ? { ...r, ...data } : r)) })),
  saveReward: (rw) => set((s) => ({ rewards: s.rewards.some((x) => x.id === rw.id) ? s.rewards.map((x) => (x.id === rw.id ? rw : x)) : [...s.rewards, rw] })),
  addActivity: (a) => set((s) => ({ activity: [{ id: `PTS-${Date.now() % 1000000}`, at: new Date().toISOString(), ...a }, ...s.activity] })),
}))
