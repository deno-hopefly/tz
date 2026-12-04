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
    <ol className="flex flex-col rounded-sm border border-line p-4">
      {items.map((it, i) => (
        <li key={i} className="relative flex gap-4 pb-5 last:pb-0">
          {i < items.length - 1 && <span className="absolute top-4 bottom-0 left-1.5 w-px -translate-x-1/2 bg-line" />}
          <span className={cn("relative mt-1.5 size-3 shrink-0 rounded-pill ring-4 ring-surface", DOT[it.tone] || DOT.neutral)} />
          {/* title + note on the left, time on the right (same as the detail lists) */}
          <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-body-strong">
                {it.title}
                {it.tag}
              </p>
              {it.text && <p className="text-caption text-muted">{it.text}</p>}
            </div>
            <time className="shrink-0 pt-0.5 text-right text-caption text-muted tabular">
              <span className="block sm:inline">{formatDate(it.time).split(", ")[0]}</span>
              <span className="sm:before:content-[',_']">{formatDate(it.time).split(", ")[1]}</span>
            </time>
          </div>
        </li>
      ))}
    </ol>
  )
}
