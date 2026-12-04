import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { cn } from "@/utils/cn"

/**
 * Label / value grid for "view" screens (modals, detail pages, drawers).
 * items: [{ label, value, copy?: string, mono?: boolean, full?: boolean }]
 *   mono  IDs, account numbers, addresses: same font as other values, tabular digits, wraps instead of cutting
 */
export default function DetailList({ items, columns = 2, className }) {
  // an item left alone in its row (before a full-width item, or last) spans the row - no empty cells
  let col = 0
  const spans = items.map((it, i) => {
    if (it.full) { col = 0; return true }
    const next = items[i + 1]
    const alone = columns === 2 && col === 0 && (!next || next.full)
    col = (col + 1) % columns
    return alone
  })
  return (
    <dl
      className={cn(
        "grid overflow-hidden rounded-sm border border-line",
        columns === 2 ? "sm:grid-cols-2" : columns === 3 ? "sm:grid-cols-3" : "",
        className,
      )}
    >
      {items.map((it, i) => (
        <div key={it.label} className={cn("-mt-px -ml-px flex flex-col gap-1 border-t border-l border-line px-4 py-3", spans[i] && "sm:col-span-full")}>
          <dt className="text-caption text-muted">{it.label}</dt>
          {/* every value: same font, size and colour - `mono` only lines digits up and keeps long codes whole */}
          <dd className="flex min-w-0 items-center gap-2 text-body text-ink">
            <span className={cn("min-w-0", it.mono ? "tabular break-all" : "truncate")}>{it.value ?? "—"}</span>
            {it.copy && <CopyButton value={it.copy} />}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function CopyButton({ value }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      title="Copy"
      onClick={(e) => {
        e.stopPropagation()
        navigator.clipboard?.writeText(value)
        setDone(true)
        setTimeout(() => setDone(false), 1200)
      }}
      className="shrink-0 text-muted transition-colors hover:text-ink"
    >
      {done ? <Check className="size-3.5 text-success-text" /> : <Copy className="size-3.5" />}
    </button>
  )
}
