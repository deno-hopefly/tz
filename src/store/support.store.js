import { create } from "zustand"
import { TICKETS } from "@/data/support.mock"

/** TEMPORARY mock store (replaced by React Query + API). */
export const useSupportStore = create((set) => ({
  tickets: TICKETS,
  update: (id, data) => set((s) => ({ tickets: s.tickets.map((t) => (t.id === id ? { ...t, ...(typeof data === "function" ? data(t) : data) } : t)) })),
  addMessage: (id, msg) =>
    set((s) => ({
      tickets: s.tickets.map((t) =>
        t.id === id
          ? { ...t, messages: [...t.messages, { id: `m${Date.now()}${Math.random()}`, at: new Date().toISOString(), ...msg }], updatedAt: new Date().toISOString() }
          : t,
      ),
    })),
}))
