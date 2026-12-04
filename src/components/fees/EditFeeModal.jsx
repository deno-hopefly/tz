import { useState } from "react"
import { Percent } from "lucide-react"
import Modal from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import { describeFee, feeFor } from "@/data/fees.mock"
import { useApprovalsStore } from "@/store/approvals.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatMoney } from "@/utils/format"

const EXAMPLES = [50, 500, 5000]
const clean = (v) => v.replace(/[^\d.]/g, "")
const str = (v) => (v == null ? "" : String(v))

/** Edit a fee. Saving never changes it directly: it creates an Approvals request. */
export default function EditFeeModal({ fee, onClose }) {
  const add = useApprovalsStore((s) => s.add)
  const me = useAuthStore((s) => s.user?.name)
  const [v, setV] = useState({ percent: str(fee.percent), fixed: str(fee.fixed), min: str(fee.min), max: str(fee.max) })
  const [reason, setReason] = useState("")

  const next = {
    percent: Number(v.percent) || 0, fixed: Number(v.fixed) || 0,
    min: v.min === "" ? null : Number(v.min), max: v.max === "" ? null : Number(v.max),
  }
  const e = {}
  if (next.percent > 20) e.percent = "Max 20%"
  if (next.min != null && next.max != null && next.min > next.max) e.max = "Must be at least the minimum"
  const changed = ["percent", "fixed", "min", "max"].some((k) => next[k] !== fee[k])
  const valid = changed && !Object.keys(e).length && reason.trim().length >= 5
  const commission = fee.kind === "commission"

  const submit = () => {
    const after = { ...fee, ...next }
    add({
      type: "fee", maker: me, amount: null, note: reason.trim(),
      title: `${fee.name}: ${describeFee(fee)} → ${describeFee(after)}`,
      changes: [{ field: commission ? "commission" : "fee", from: describeFee(fee), to: describeFee(after) }],
      payload: { feeId: fee.id, values: next },
    })
    toast.info("Sent for approval", "Another admin must approve before the new fee goes live")
    onClose()
  }

  const field = (k, label, unit) => (
    <Input label={label} inputMode="decimal" value={v[k]} placeholder={k === "min" || k === "max" ? "None" : "0"} error={e[k]}
      onChange={(x) => setV((s) => ({ ...s, [k]: clean(x.target.value) }))} icon={() => <span className="text-caption text-muted">{unit}</span>} />
  )

  return (
    <Modal open onClose={onClose} size="md" icon={Percent} title={`Edit ${commission ? "commission" : "fee"}`} subtitle={`${fee.name} · now ${describeFee(fee)}`}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!valid} onClick={submit}>Send for approval</Button></>}>
      <div className="flex flex-col gap-stack">
        <div className="grid grid-cols-2 gap-stack">
          {field("percent", "Percentage", "%")}
          {field("fixed", "Fixed amount", "$")}
          {field("min", "Minimum", "$")}
          {field("max", "Maximum", "$")}
        </div>

        <div className="overflow-hidden rounded-sm border border-line">
          <div className="grid grid-cols-3 border-b border-line bg-subtle px-4 py-2 text-caption text-muted">
            <span>{commission ? "Booking" : "Transaction"}</span><span className="text-right">Now</span><span className="text-right">New</span>
          </div>
          {EXAMPLES.map((amt) => {
            const a = feeFor(fee, amt)
            const b = feeFor({ ...fee, ...next }, amt)
            return (
              <div key={amt} className="grid grid-cols-3 border-b border-line px-4 py-2.5 text-body tabular last:border-0">
                <span>{formatMoney(amt)}</span>
                <span className="text-right text-secondary">{formatMoney(a)}</span>
                <span className={b > a ? "text-right font-medium text-danger-text" : b < a ? "text-right font-medium text-success-text" : "text-right"}>{formatMoney(b)}</span>
              </div>
            )
          })}
        </div>

        <Input label="Reason for change" placeholder="e.g. Bank charges went up" value={reason} onChange={(x) => setReason(x.target.value)} />
        <p className="text-caption text-muted">Fee changes need a second admin. Users see the new fee in the app as soon as it's approved.</p>
      </div>
    </Modal>
  )
}
