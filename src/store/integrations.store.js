import { create } from "zustand"
import { API_KEYS, INTEGRATIONS, WEBHOOKS } from "@/data/integrations.mock"

/** TEMPORARY mock store (replaced by React Query + API). */
export const useIntegrationsStore = create((set) => ({
  integrations: INTEGRATIONS,
  webhooks: WEBHOOKS,
  keys: API_KEYS,
  update: (id, data) => set((s) => ({ integrations: s.integrations.map((x) => (x.id === id ? { ...x, ...data } : x)) })),
  updateWebhook: (id, data) => set((s) => ({ webhooks: s.webhooks.map((x) => (x.id === id ? { ...x, ...data } : x)) })),
  addKey: (k) => set((s) => ({ keys: [k, ...s.keys] })),
  updateKey: (id, data) => set((s) => ({ keys: s.keys.map((x) => (x.id === id ? { ...x, ...data } : x)) })),
}))
