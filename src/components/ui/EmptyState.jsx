import { Inbox } from "lucide-react"

export default function EmptyState({ icon: Icon = Inbox, title = "No records found", text = "Try changing filters or search.", action }) {
  return (
    <div className="flex flex-col items-center gap-2 px-card py-12 text-center">
      <span className="mb-2 flex size-12 items-center justify-center rounded-pill bg-subtle text-muted">
        <Icon className="size-5" strokeWidth={1.75} />
      </span>
      <h3>{title}</h3>
      <p className="text-caption text-muted">{text}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
