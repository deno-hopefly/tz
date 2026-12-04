import { Snowflake, Sun, Trash2 } from "lucide-react"

export const CARD_ACTIONS = {
  freeze: {
    tone: "info", icon: Snowflake, next: "Frozen", title: "Freeze this card?", confirmLabel: "Freeze card",
    description: "All new payments are declined until the card is unfrozen. The user can see it's frozen.",
    impact: ["Online, in-store and recurring payments are declined", "Balance stays on the card"],
    reasons: [
      { value: "Suspicious activity", label: "Suspicious activity" },
      { value: "Requested by user", label: "Requested by user" },
      { value: "Open dispute", label: "Open dispute" },
    ],
  },
  unfreeze: {
    tone: "success", icon: Sun, next: "Active", title: "Unfreeze this card?", confirmLabel: "Unfreeze card",
    description: "The card can be used for payments again.",
    reasons: [
      { value: "Activity reviewed", label: "Activity reviewed and cleared" },
      { value: "Requested by user", label: "Requested by user" },
    ],
  },
  terminate: {
    tone: "danger", icon: Trash2, next: "Terminated", title: "Terminate this card?", confirmLabel: "Terminate card",
    description: "The card is closed permanently. This can't be undone.",
    impact: ["Card number stops working forever", "Remaining balance moves back to the wallet", "Recurring payments will fail"],
    reasons: [
      { value: "Card compromised", label: "Card compromised" },
      { value: "Fraud confirmed", label: "Fraud confirmed" },
      { value: "Requested by user", label: "Requested by user" },
      { value: "Account closed", label: "Account closed" },
    ],
  },
}


/** Which buttons a card status allows. */
export const cardActionsFor = (status) => ({
  freeze: status === "Active" ? "freeze" : status === "Frozen" || status === "Locked" ? "unfreeze" : null,
  terminate: status !== "Terminated",
})
