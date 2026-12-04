import { Link } from "react-router-dom"
import { ChevronRight } from "lucide-react"
import { cn } from "@/utils/cn"

/** Clickable row inside a Card (Needs attention, settings lists, quick links). */
export default function ListRow({ to, onClick, leading, title, caption, value, className }) {
  const Comp = to ? Link : "button"
  return (
    <Comp
      to={to}
      onClick={onClick}
      className={cn("flex h-row w-full items-center gap-3 border-t border-line px-card text-left first:border-t-0 hover:bg-page", className)}
    >
      {leading}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-body">{title}</span>
        {caption && <span className="block text-caption text-muted">{caption}</span>}
      </span>
      {value !== undefined && <span className="text-body-strong tabular">{value}</span>}
      <ChevronRight className="size-4 text-muted" />
    </Comp>
  )
}
