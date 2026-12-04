import { useState } from "react"
import { Gauge } from "lucide-react"
import Modal from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import { useCardsStore } from "@/store/cards.store"
import { toast } from "@/store/toast.store"
import { formatMoney } from "@/utils/format"

const MAX = 50000
const PERIODS = [
  ["daily", "Daily limit", "Resets every day at 00:00"],
  ["weekly", "Weekly limit", "Resets every Monday"],
  ["monthly", "Monthly limit", "Resets on the 1st"],
]

/** Change daily / weekly / monthly spending limits of a card. */
export default function EditLimitsModal({ card, open, onClose }) {
  const updateCard = useCardsStore((s) => s.updateCard)
  const [values, setValues] = useState(() => Object.fromEntries(PERIODS.map(([k]) => [k, String(card.limits[k].limit)])))
  const [saving, setSaving] = useState(false)

  const n = (k) => Number(values[k])
  const errors = {}
  PERIODS.forEach(([k]) => {
    if (!values[k] || Number.isNaN(n(k)) || n(k) <= 0) errors[k] = "Enter an amount greater than 0"
    else if (n(k) > MAX) errors[k] = `Maximum is ${formatMoney(MAX)}`
  })
  if (!errors.daily && !errors.weekly && n("daily") > n("weekly")) errors.daily = "Daily can't be higher than weekly"
  if (!errors.weekly && !errors.monthly && n("weekly") > n("monthly")) errors.weekly = "Weekly can't be higher than monthly"
  const invalid = Object.keys(errors).length > 0

  const save = async () => {
    setSaving(true)
    await new Promise((r) => setTimeout(r, 500)) // TODO: API
    updateCard(card.id, (c) => ({
      limits: Object.fromEntries(PERIODS.map(([k]) => [k, { ...c.limits[k], limit: n(k) }])),
    }))
    setSaving(false)
    toast.success("Limits updated", `${card.name} •••• ${card.last4}`)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      icon={Gauge}
      title="Edit spending limits"
      subtitle={`${card.name} •••• ${card.last4}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={save} loading={saving} disabled={invalid}>Save limits</Button>
        </>
      }
    >
      <div className="flex flex-col gap-stack">
        {PERIODS.map(([k, label, hint]) => (
          <div key={k} className="flex flex-col gap-1">
            <Input
              label={label}
              placeholder="0.00"
              inputMode="decimal"
              value={values[k]}
              onChange={(e) => setValues((v) => ({ ...v, [k]: e.target.value.replace(/[^\d.]/g, "") }))}
              icon={() => <span className="text-body text-muted">$</span>}
              error={errors[k]}
            />
            {!errors[k] && <span className="text-caption text-muted">{hint} · used {formatMoney(card.limits[k].spent)}</span>}
          </div>
        ))}
      </div>
    </Modal>
  )
}
