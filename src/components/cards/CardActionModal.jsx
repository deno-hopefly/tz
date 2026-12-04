import ConfirmModal from "@/components/ui/ConfirmModal"
import { useCardsStore } from "@/store/cards.store"
import { toast } from "@/store/toast.store"
import { CARD_ACTIONS } from "./cardActions"

/** Freeze / Unfreeze / Terminate with reason (mock store now, API later). */
export default function CardActionModal({ action, card, onClose }) {
  const updateCard = useCardsStore((s) => s.updateCard)
  const c = action && CARD_ACTIONS[action]
  if (!c || !card) return null
  return (
    <ConfirmModal
      open
      onClose={onClose}
      tone={c.tone}
      icon={c.icon}
      title={c.title}
      description={`${card.name} •••• ${card.last4} · ${card.userName}. ${c.description}`}
      impact={c.impact}
      reasons={c.reasons}
      confirmLabel={c.confirmLabel}
      onConfirm={async () => {
        await new Promise((r) => setTimeout(r, 500)) // TODO: API
        updateCard(card.id, () => ({ status: c.next, ...(c.next === "Terminated" ? { balance: 0, isDefault: false } : {}) }))
        toast.success(`Card ${c.next.toLowerCase()}`, `${card.name} •••• ${card.last4}`)
      }}
    />
  )
}
