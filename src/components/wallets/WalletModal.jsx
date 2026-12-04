import { useState } from "react"
import { Link } from "react-router-dom"
import { ExternalLink, Minus, Plus, Scale, Snowflake, Sun } from "lucide-react"
import Modal, { ModalSection } from "@/components/ui/Modal"
import Button from "@/components/ui/Button"
import Input from "@/components/ui/Input"
import Select from "@/components/ui/Select"
import Avatar from "@/components/ui/Avatar"
import StatusBadge from "@/components/ui/StatusBadge"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { useWalletsStore } from "@/store/wallets.store"
import { useApprovalsStore } from "@/store/approvals.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { formatDate, formatMoney } from "@/utils/format"
import { cn } from "@/utils/cn"

const ADJUST_LIMIT = 1000 // above this needs a second admin (maker-checker)
const ADJUST_REASONS = [
  { value: "Failed transaction refund", label: "Failed transaction refund" },
  { value: "Goodwill credit", label: "Goodwill credit" },
  { value: "Duplicate credit correction", label: "Duplicate credit correction" },
  { value: "Chargeback", label: "Chargeback" },
]

function AdjustModal({ w, onClose }) {
  const update = useWalletsStore((s) => s.update)
  const me = useAuthStore((s) => s.user?.name)
  const addApproval = useApprovalsStore((s) => s.add)
  const [type, setType] = useState("credit")
  const [amount, setAmount] = useState("")
  const [reason, setReason] = useState("")
  const [note, setNote] = useState("")
  const [saving, setSaving] = useState(false)
  const n = Number(amount)
  const error = amount && (!(n > 0) ? "Enter an amount" : type === "debit" && n > w.balance - w.onHold ? "More than the available balance" : null)
  const needs2 = n > ADJUST_LIMIT
  const valid = n > 0 && !error && reason

  const save = async () => {
    setSaving(true)
    await new Promise((r) => setTimeout(r, 500)) // TODO: API
    if (needs2) {
      const bal = w.balance + (type === "credit" ? n : -n)
      addApproval({
        type: "adjustment", maker: me, amount: n, note: [reason, note].filter(Boolean).join(" · "),
        title: `${type === "credit" ? "Credit" : "Debit"} ${formatMoney(n, w.currency)} ${type === "credit" ? "to" : "from"} ${w.userName} (${w.currency})`,
        changes: [{ field: "balance", from: formatMoney(w.balance, w.currency), to: formatMoney(bal, w.currency) }],
        payload: { walletId: w.id, type, amount: n, reason },
      })
      toast.info("Sent for approval", `${formatMoney(n, w.currency)} ${type} needs a second admin (Approvals)`)
    } else {
      const dir = type === "credit" ? "in" : "out"
      update(w.id, (x) => {
        const bal = Math.round((x.balance + (dir === "in" ? n : -n)) * 100) / 100
        return { balance: bal, ledger: [{ id: `LED-${Date.now() % 1000000}`, label: `Manual ${type} · ${reason}${note ? ` · ${note}` : ""} · by ${me}`, direction: dir, amount: n, balanceAfter: bal, at: new Date().toISOString() }, ...x.ledger] }
      })
      toast.success(`Wallet ${type === "credit" ? "credited" : "debited"}`, `${formatMoney(n, w.currency)} · ${w.userName}`)
    }
    onClose()
  }

  return (
    <Modal open onClose={onClose} size="sm" icon={Scale} title="Adjust balance" subtitle={`${w.userName} · ${w.currency} wallet`}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!valid} loading={saving} onClick={save}>{needs2 ? "Send for approval" : type === "credit" ? "Credit wallet" : "Debit wallet"}</Button></>}>
      <div className="flex flex-col gap-stack">
        <div className="grid grid-cols-2 gap-2">
          {[["credit", Plus, "Credit"], ["debit", Minus, "Debit"]].map(([v, Icon, l]) => (
            <button key={v} onClick={() => setType(v)}
              className={cn("flex h-control items-center justify-center gap-2 rounded-sm border text-body", type === v ? "border-ink font-medium" : "border-line text-secondary hover:border-line-strong")}>
              <Icon className="size-4" /> {l}
            </button>
          ))}
        </div>
        <Input label="Amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))} error={error}
          icon={() => <span className="text-caption text-muted">{w.currency}</span>} />
        <Select label="Reason" className="w-full" value={reason} placeholder="Choose a reason" onChange={setReason} options={ADJUST_REASONS} />
        <Input label="Note (optional)" placeholder="Ticket ID or details" value={note} onChange={(e) => setNote(e.target.value)} />
        <p className="text-caption text-muted">
          Available {formatMoney(w.balance - w.onHold, w.currency)}. Adjustments over {formatMoney(ADJUST_LIMIT)} need a second admin. Every adjustment is in the audit log.
        </p>
      </div>
    </Modal>
  )
}

/** User wallet: balance breakdown, ledger, freeze / adjust. */
export default function WalletModal({ id, onClose }) {
  const w = useWalletsStore((s) => s.wallets.find((x) => x.id === id))
  const update = useWalletsStore((s) => s.update)
  const [confirm, setConfirm] = useState(null) // freeze | unfreeze
  const [adjust, setAdjust] = useState(false)
  if (!w) return null
  const frozen = w.status === "Frozen"

  return (
    <>
      <Modal
        open
        onClose={onClose}
        size="lg"
        header={
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Avatar name={w.userName} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate">{w.userName} · {w.currency}</h2>
                <StatusBadge status={w.status} />
              </div>
              <p className="truncate font-mono text-caption text-muted">{w.id}</p>
            </div>
          </div>
        }
        footerStart={<Link to={`/users/${w.userId}?tab=wallets`} className="flex items-center gap-1.5 text-body-strong text-secondary hover:text-ink"><ExternalLink className="size-4" /> View user</Link>}
        footer={
          <>
            {frozen
              ? <Button variant="success-soft" icon={Sun} onClick={() => setConfirm("unfreeze")}>Unfreeze</Button>
              : <Button variant="info-soft" icon={Snowflake} onClick={() => setConfirm("freeze")}>Freeze wallet</Button>}
            <Button icon={Scale} disabled={frozen} onClick={() => setAdjust(true)}>Adjust balance</Button>
          </>
        }
      >
        <div className="flex flex-col gap-section">
          <div className="grid grid-cols-3 gap-3">
            {[["Balance", w.balance], ["On hold", w.onHold], ["Available", w.balance - w.onHold]].map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1 rounded-sm bg-subtle px-4 py-3">
                <span className="text-caption text-muted">{k}</span>
                <span className="text-h3 tabular">{formatMoney(v, w.currency)}</span>
              </div>
            ))}
          </div>

          <ModalSection title="Ledger">
            <div className="overflow-hidden rounded-sm border border-line">
              {w.ledger.map((l) => (
                <div key={l.id} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-0">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body-strong">{l.label}</span>
                    <span className="block font-mono text-caption text-muted">{l.id} · {formatDate(l.at)}</span>
                  </span>
                  <span className="flex flex-col items-end">
                    <span className={cn("text-body-strong tabular", l.direction === "in" && "text-success-text")}>{l.direction === "in" ? "+" : "−"}{formatMoney(l.amount, w.currency)}</span>
                    <span className="text-caption text-muted tabular">Bal {formatMoney(l.balanceAfter, w.currency)}</span>
                  </span>
                </div>
              ))}
            </div>
          </ModalSection>
        </div>
      </Modal>

      {adjust && <AdjustModal w={w} onClose={() => setAdjust(false)} />}
      <ConfirmModal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        tone={confirm === "freeze" ? "info" : "success"}
        icon={confirm === "freeze" ? Snowflake : Sun}
        title={confirm === "freeze" ? "Freeze this wallet?" : "Unfreeze this wallet?"}
        description={confirm === "freeze" ? "Money can come in but can't leave this wallet. Other wallets of the user still work." : "The wallet can send and spend again."}
        reasons={confirm === "freeze"
          ? [{ value: "Risk alert", label: "Risk alert" }, { value: "Court / legal order", label: "Court / legal order" }, { value: "Requested by user", label: "Requested by user" }]
          : [{ value: "Review completed", label: "Review completed" }, { value: "Requested by user", label: "Requested by user" }]}
        confirmLabel={confirm === "freeze" ? "Freeze wallet" : "Unfreeze"}
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 400))
          update(w.id, () => ({ status: confirm === "freeze" ? "Frozen" : "Active" }))
          toast.success(confirm === "freeze" ? "Wallet frozen" : "Wallet unfrozen", `${w.userName} · ${w.currency}`)
        }}
      />
    </>
  )
}
