import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/utils/cn"

export default function Pagination({ page, pageSize, total, onChange }) {
  if (!total) return null
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const from = total ? (page - 1) * pageSize + 1 : 0
  const to = Math.min(page * pageSize, total)
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1)

  const btn = "flex size-control-sm items-center justify-center rounded-sm text-body-strong tabular"
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span className="text-caption text-muted tabular">Showing {from}–{to} of {total}</span>
      <div className="flex items-center gap-1">
        <button className={cn(btn, "hover:bg-subtle disabled:opacity-40")} disabled={page === 1} onClick={() => onChange(page - 1)}>
          <ChevronLeft className="size-4" />
        </button>
        {nums.map((n, i) => (
          <span key={n} className="flex items-center gap-1">
            {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-caption text-muted">…</span>}
            <button className={cn(btn, n === page ? "bg-primary text-on-primary" : "hover:bg-subtle")} onClick={() => onChange(n)}>{n}</button>
          </span>
        ))}
        <button className={cn(btn, "hover:bg-subtle disabled:opacity-40")} disabled={page === pages} onClick={() => onChange(page + 1)}>
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  )
}
