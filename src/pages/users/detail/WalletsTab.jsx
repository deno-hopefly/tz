import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react"
import Card from "@/components/ui/Card"
import StatusBadge from "@/components/ui/StatusBadge"
import Button from "@/components/ui/Button"
import { CopyButton } from "@/components/ui/DetailList"
import { toast } from "@/store/toast.store"
import { formatMoney } from "@/utils/format"

export default function WalletsTab({ detail }) {
  return (
    <div className="grid gap-section md:grid-cols-2 xl:grid-cols-3">
      {detail.wallets.map((w) => (
        <Card key={w.currency}>
          <div className="flex flex-col gap-stack">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-sm bg-subtle text-body-strong">{w.currency.slice(0, 2)}</span>
              <div className="min-w-0 flex-1">
                <p className="text-body-strong">{w.currency}</p>
                <p className="text-caption text-muted">{w.name}</p>
              </div>
              <StatusBadge status={w.status} />
            </div>
            <div>
              <p className="text-caption text-muted">Balance</p>
              <p className="text-display tabular">{formatMoney(w.balance, w.currency)}</p>
              <p className="text-caption text-muted tabular">Available: {formatMoney(w.available, w.currency)}</p>
            </div>
            {w.address && (
              <div className="flex items-center gap-2 rounded-sm bg-subtle px-3 py-2">
                <span className="min-w-0 flex-1 truncate font-mono text-caption">{w.address}</span>
                <CopyButton value={w.address} />
              </div>
            )}
            <div className="grid grid-cols-2 gap-2 border-t border-line pt-4">
              <Button variant="secondary" size="sm" icon={ArrowDownLeft} className="justify-center"
                onClick={() => toast.info("Sent for approval", "Manual credit needs a second admin to approve.")}>Credit</Button>
              <Button variant="secondary" size="sm" icon={ArrowUpRight} className="justify-center"
                onClick={() => toast.info("Sent for approval", "Manual debit needs a second admin to approve.")}>Debit</Button>
            </div>
          </div>
        </Card>
      ))}
      {!detail.wallets.length && (
        <Card><p className="flex items-center gap-2 text-body text-muted"><Wallet className="size-4" /> No wallets</p></Card>
      )}
    </div>
  )
}
