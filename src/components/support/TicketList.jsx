import { useMemo, useState } from "react"
import { Inbox, Search, Star } from "lucide-react"
import Input from "@/components/ui/Input"
import Select from "@/components/ui/Select"
import Avatar from "@/components/ui/Avatar"
import EmptyState from "@/components/ui/EmptyState"
import { useAuthStore } from "@/store/auth.store"
import { cn } from "@/utils/cn"
import { PriorityDot, shortWhen } from "./supportUi"

const PRIO = { High: 0, Medium: 1, Low: 2 }

/** Left pane: ticket inbox with search, view and sort. */
export default function TicketList({ tickets, activeId, onSelect }) {
  const me = useAuthStore((s) => s.user?.name)
  const [q, setQ] = useState("")
  const [view, setView] = useState("open")
  const [sort, setSort] = useState("newest")

  const views = {
    open: { label: "Open & pending", fn: (t) => t.status === "Open" || t.status === "Pending" },
    mine: { label: "Assigned to me", fn: (t) => t.assignee === me && t.status !== "Closed" },
    unassigned: { label: "Unassigned", fn: (t) => !t.assignee && t.status === "Open" },
    starred: { label: "Starred", fn: (t) => t.starred },
    resolved: { label: "Resolved & closed", fn: (t) => t.status === "Resolved" || t.status === "Closed" },
    all: { label: "All tickets", fn: () => true },
  }

  const list = useMemo(
    () =>
      tickets
        .filter((t) => views[view].fn(t) && `${t.id} ${t.userName} ${t.subject} ${t.userId}`.toLowerCase().includes(q.toLowerCase()))
        .sort((a, b) =>
          sort === "priority" ? PRIO[a.priority] - PRIO[b.priority] || new Date(b.updatedAt) - new Date(a.updatedAt)
          : (sort === "oldest" ? 1 : -1) * (new Date(a.updatedAt) - new Date(b.updatedAt))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tickets, view, sort, q, me],
  )

  return (
    <aside className={cn("flex min-h-0 w-full shrink-0 flex-col border-r border-line md:w-80", activeId && "hidden md:flex")}>
      {/* mobile: search + status in one row (no sort); desktop: status + sort, search below */}
      <div className="flex items-center gap-2 border-b border-line px-4 py-3 md:flex-col md:items-stretch md:gap-3 md:p-4">
        <div className="flex shrink-0 items-center gap-2 max-md:order-2">
          <Select size="sm" value={view} onChange={setView} className="md:flex-1"
            options={Object.entries(views).map(([value, v]) => ({ value, label: v.label, count: tickets.filter(v.fn).length }))} />
          <Select size="sm" value={sort} onChange={setSort} className="max-md:hidden"
            options={[{ value: "newest", label: "Newest" }, { value: "oldest", label: "Oldest" }, { value: "priority", label: "Priority" }]} />
        </div>
        <Input icon={Search} placeholder="Search tickets" value={q} onChange={(e) => setQ(e.target.value)} className="max-md:min-w-0 max-md:flex-1" />
      </div>

      <div className="flex-1 overflow-y-auto">
        {list.length === 0 ? (
          <EmptyState icon={Inbox} title="No tickets" text="Nothing matches this view." />
        ) : (
          list.map((t) => {
            const active = t.id === activeId
            return (
              <button
                key={t.id}
                onClick={() => onSelect(t.id)}
                className={cn(
                  "relative flex w-full gap-3 border-b border-line px-4 py-3 text-left transition-colors",
                  active ? "bg-subtle" : "hover:bg-subtle",
                )}
              >
                {active && <span className="absolute inset-y-0 left-0 w-0.5 bg-brand" />}
                <Avatar name={t.userName} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className={cn("flex-1 truncate text-body", t.unread ? "font-semibold text-ink" : "font-medium")}>{t.userName}</span>
                    <span className="shrink-0 text-caption text-muted tabular">{shortWhen(t.updatedAt)}</span>
                  </span>
                  <span className="mt-0.5 flex items-center gap-2">
                    <span className={cn("flex-1 truncate text-caption", t.unread ? "text-ink" : "text-secondary")}>{t.subject}</span>
                    {t.unread > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-pill bg-brand px-1.5 text-caption font-medium text-white tabular">{t.unread}</span>
                    )}
                  </span>
                  <span className="mt-1.5 flex items-center gap-2 text-caption text-muted">
                    <PriorityDot priority={t.priority} />
                    <span className="font-mono">{t.id}</span>
                    <span>·</span>
                    <span>{t.status}</span>
                    {t.starred && <Star className="ml-auto size-3.5 fill-gold text-gold" />}
                  </span>
                </span>
              </button>
            )
          })
        )}
      </div>
      <div className="border-t border-line px-4 py-2.5 text-caption text-muted tabular max-md:hidden">{list.length} tickets</div>
    </aside>
  )
}
