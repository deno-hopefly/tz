import StatusBadge from "@/components/ui/StatusBadge"
import { TxnAmount, TxnType } from "@/components/transactions/txnUi"
import { useTransactionsStore } from "@/store/transactions.store"
import { formatDate } from "@/utils/format"

/** All transactions of one user (mock store now, API later). */
export function useUserTransactions(userId) {
  const all = useTransactionsStore((s) => s.transactions)
  return all.filter((t) => t.userId === userId)
}

export const TXN_COLUMNS = [
  { key: "type", header: "Transaction", render: (r) => <TxnType txn={r} /> },
  { key: "id", header: "ID", render: (r) => <span className="font-mono text-caption text-secondary">{r.id}</span> },
  { key: "date", header: "Date", render: (r) => <span className="text-secondary">{formatDate(r.date)}</span> },
  { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
  { key: "amount", header: "Amount", align: "right", render: (r) => <TxnAmount txn={r} /> },
]
