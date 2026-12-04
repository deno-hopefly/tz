import { useNavigate } from "react-router-dom"
import { Bell, CheckCheck } from "lucide-react"
import Popover, { PopoverDivider } from "@/components/ui/Popover"
import { useAdminInboxStore } from "@/store/adminInbox.store"
import { cn } from "@/utils/cn"

const timeAgo = (iso) => {
  const m = Math.round((Date.now() - new Date(iso)) / 60000)
  if (m < 1) return "just now"
  if (m < 60) return `${m}m ago`
  if (m < 1440) return `${Math.round(m / 60)}h ago`
  return `${Math.round(m / 1440)}d ago`
}

export default function NotificationBell({ className }) {
  const { items, markRead, markAllRead } = useAdminInboxStore()
  const navigate = useNavigate()
  const unread = items.filter((n) => !n.read).length

  return (
    <Popover
      align="right"
      width="w-80"
      trigger={({ toggle }) => (
        <button className={cn(className, "relative")} onClick={toggle} title="Notifications">
          <Bell className="size-5" strokeWidth={1.75} />
          {unread > 0 && <span className="absolute top-2.5 right-2.5 size-2 rounded-pill bg-brand ring-2 ring-surface" />}
        </button>
      )}
    >
      {({ close }) => (
        <>
          <div className="flex items-center justify-between px-3 pt-1.5 pb-1">
            <p className="text-body-strong">Notifications{unread > 0 && <span className="text-muted"> · {unread} new</span>}</p>
            {unread > 0 && (
              <button className="flex items-center gap-1 text-caption text-secondary hover:text-ink" onClick={markAllRead}>
                <CheckCheck className="size-3.5" /> Mark all read
              </button>
            )}
          </div>
          <PopoverDivider />
          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 && <p className="px-3 py-6 text-center text-caption text-muted">No notifications</p>}
            {items.map((n) => (
              <button
                key={n.id}
                className="flex w-full gap-3 rounded-sm px-3 py-2.5 text-left transition-colors hover:bg-subtle"
                onClick={() => { markRead(n.id); close(); navigate(n.to) }}
              >
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-pill", n.read ? "bg-transparent" : "bg-brand")} />
                <span className="min-w-0 flex-1">
                  <span className={cn("block text-body", !n.read && "font-medium")}>{n.title}</span>
                  <span className="block truncate text-caption text-muted">{n.text}</span>
                  <span className="block text-caption text-muted">{timeAgo(n.at)}</span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </Popover>
  )
}
