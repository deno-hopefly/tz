import { create } from "zustand"
import { CARD_ISSUES, CARDS } from "@/data/cards.mock"

/** TEMPORARY mock store (replaced by React Query + API). */
export const useCardsStore = create((set) => ({
  cards: CARDS,
  issues: CARD_ISSUES,
  updateCard: (id, fn) => set((s) => ({ cards: s.cards.map((c) => (c.id === id ? { ...c, ...fn(c) } : c)) })),
  updateIssue: (id, data) => set((s) => ({ issues: s.issues.map((x) => (x.id === id ? { ...x, ...data } : x)) })),
}))
