import { create } from "zustand"

const ago = (min) => new Date(Date.now() - min * 60000).toISOString()

/** TEMPORARY mock: alerts for the signed-in admin (header bell). */
const INBOX = [
  { id: "n1", title: "High-risk alert", text: "Sanctions list match on user U-10482", to: "/risk", at: ago(4), read: false },
  { id: "n2", title: "Withdrawal pending approval", text: "$12,400 withdrawal waiting for review", to: "/approvals", at: ago(22), read: false },
  { id: "n3", title: "New KYC submissions", text: "18 documents added to the KYC queue", to: "/kyc", at: ago(65), read: false },
  { id: "n4", title: "Support ticket escalated", text: "Ticket #TK-2291 marked urgent", to: "/support", at: ago(180), read: true },
  { id: "n5", title: "Settlement completed", text: "Daily card settlement processed", to: "/transactions", at: ago(600), read: true },
]

export const useAdminInboxStore = create((set) => ({
  items: INBOX,
  markRead: (id) => set((s) => ({ items: s.items.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
  markAllRead: () => set((s) => ({ items: s.items.map((n) => ({ ...n, read: true })) })),
}))
