import { cn } from "@/utils/cn"
import { formatDate } from "@/utils/format"

const DOT = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
  neutral: "bg-muted",
}

/**
 * Vertical timeline - activity log, KYC history, order / withdrawal status.
 * items: [{ title, text?, time, tone?, tag? }]
 */
export default function Timeline({ items }) {
  return (
    <ol className="flex flex-col">
      {items.map((it, i) => (
        <li key={i} className="relative flex gap-4 pb-5 last:pb-0">
          {i < items.length - 1 && <span className="absolute top-4 bottom-0 left-1.5 w-px -translate-x-1/2 bg-line" />}
          <span className={cn("relative mt-1.5 size-3 shrink-0 rounded-pill ring-4 ring-surface", DOT[it.tone] || DOT.neutral)} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-body-strong">
                {it.title}
                {it.tag}
              </p>
              {it.text && <p className="text-caption text-muted">{it.text}</p>}
            </div>
            <time className="shrink-0 text-caption text-muted tabular">{formatDate(it.time)}</time>
          </div>
        </li>
      ))}
    </ol>
  )
}
