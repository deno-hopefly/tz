import { create } from "zustand"
import { CAMPAIGNS, TEMPLATES } from "@/data/notifications.mock"

/** TEMPORARY mock store (replaced by React Query + API). */
export const useNotificationsStore = create((set) => ({
  campaigns: CAMPAIGNS,
  templates: TEMPLATES,
  addCampaign: (c) => set((s) => ({ campaigns: [c, ...s.campaigns] })),
  updateCampaign: (id, data) => set((s) => ({ campaigns: s.campaigns.map((c) => (c.id === id ? { ...c, ...data } : c)) })),
  updateTemplate: (id, data) => set((s) => ({ templates: s.templates.map((t) => (t.id === id ? { ...t, ...data } : t)) })),
}))
