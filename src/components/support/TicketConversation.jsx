import { useEffect, useRef, useState } from "react"
import { Bot, ChevronLeft, CheckCircle2, Lock, Paperclip, PanelRight, RotateCcw, Send, Star, UserCheck } from "lucide-react"
import Button from "@/components/ui/Button"
import Avatar from "@/components/ui/Avatar"
import StatusBadge from "@/components/ui/StatusBadge"
import { useSupportStore } from "@/store/support.store"
import { useAuthStore } from "@/store/auth.store"
import { toast } from "@/store/toast.store"
import { cn } from "@/utils/cn"
import { timeOf } from "./supportUi"

function Message({ m }) {
  if (m.kind === "event") {
    return (
      <div className="flex items-center gap-3 py-1 text-caption text-muted">
        <span className="h-px flex-1 bg-line" />
        <span>{m.text} · {timeOf(m.at)}</span>
        <span className="h-px flex-1 bg-line" />
      </div>
    )
  }
  const mine = m.kind !== "user"
  const meta = {
    bot: <><Bot className="size-3.5" /> TizoPay Assist (AI)</>,
    agent: m.author,
    note: <><Lock className="size-3.5" /> Internal note · {m.author}</>,
    user: m.author,
  }[m.kind]
  return (
    <div className={cn("flex items-end gap-2", mine && "flex-row-reverse")}>
      {m.kind === "bot" ? (
        <span className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-info-bg text-info-text"><Bot className="size-4" /></span>
      ) : (
        <Avatar name={m.author} />
      )}
      <div
        className={cn(
          "flex max-w-xl flex-col gap-1 rounded-card px-4 py-3",
          m.kind === "user" && "bg-subtle",
          m.kind === "agent" && "bg-info-bg",
          m.kind === "bot" && "bg-info-bg",
          m.kind === "note" && "border border-dashed border-warning bg-warning-bg",
        )}
      >
        <span className={cn("flex items-center gap-1.5 text-caption font-medium", m.kind === "note" ? "text-warning-text" : m.kind === "user" ? "text-ink" : "text-info-text")}>{meta}</span>
        <p className="whitespace-pre-line text-body">{m.text}</p>
        <span className="text-caption text-muted tabular">{timeOf(m.at)}</span>
      </div>
    </div>
  )
}

/** Middle pane: header with actions, thread, composer (reply / internal note). */
export default function TicketConversation({ ticket: t, onBack, onToggleDetails }) {
  const update = useSupportStore((s) => s.update)
  const addMessage = useSupportStore((s) => s.addMessage)
  const me = useAuthStore((s) => s.user?.name)
  const [text, setText] = useState("")
  const end = useRef(null)
  const closed = t.status === "Closed" || t.status === "Resolved"

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }) }, [t.id, t.messages.length])
  useEffect(() => { setText("") }, [t.id])
  useEffect(() => { if (t.unread) update(t.id, { unread: 0 }) }, [t.id, t.unread, update])

  const send = () => {
    const body = text.trim()
    if (!body) return
    addMessage(t.id, { kind: "agent", author: me, text: body })
    update(t.id, (x) => ({ status: x.status === "Open" ? "Pending" : x.status, assignee: x.assignee || me }))
    toast.success("Reply sent", `${t.userName} gets it via ${t.channel.toLowerCase()}`)
    setText("")
  }
  const setStatus = (status) => {
    update(t.id, { status })
    addMessage(t.id, { kind: "event", text: `${me} marked the ticket as ${status.toLowerCase()}` })
    toast.success(`Ticket ${status.toLowerCase()}`, `${t.id} · ${t.subject}`)
  }
  const assignMe = () => {
    update(t.id, { assignee: me })
    addMessage(t.id, { kind: "event", text: `${me} took over the ticket` })
  }

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col">
      <header className="flex items-center gap-2 border-b border-line bg-surface px-3 py-3 sm:gap-3 sm:px-4">
        <Button variant="secondary" size="icon" className="size-control-sm shrink-0 md:hidden" onClick={onBack} aria-label="Back"><ChevronLeft className="size-4" /></Button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-mono whitespace-nowrap">#{t.id}</h3>
            <StatusBadge status={t.status} />
          </div>
          <p className="truncate text-caption text-muted">{t.subject}</p>
        </div>
        <Button variant="ghost" size="icon" className="size-control-sm" aria-label="Star" onClick={() => update(t.id, { starred: !t.starred })}>
          <Star className={cn("size-4", t.starred && "fill-gold text-gold")} />
        </Button>
        {!t.assignee && <Button variant="secondary" size="sm" icon={UserCheck} className="max-sm:size-control-sm max-sm:justify-center max-sm:gap-0 max-sm:px-0 max-sm:text-[0px]" title="Assign to me" aria-label="Assign to me" onClick={assignMe}>Assign to me</Button>}
        {closed ? (
          <Button variant="secondary" size="sm" icon={RotateCcw} className="max-sm:size-control-sm max-sm:justify-center max-sm:gap-0 max-sm:px-0 max-sm:text-[0px]" title="Reopen" aria-label="Reopen" onClick={() => setStatus("Open")}>Reopen</Button>
        ) : (
          <Button variant="success" size="sm" icon={CheckCircle2} className="max-sm:size-control-sm max-sm:justify-center max-sm:gap-0 max-sm:px-0 max-sm:text-[0px]" title="Resolve" aria-label="Resolve" onClick={() => setStatus("Resolved")}>Resolve</Button>
        )}
        <Button variant="secondary" size="icon" className="size-control-sm xl:hidden" onClick={onToggleDetails} aria-label="Details"><PanelRight className="size-4" /></Button>
      </header>

      <div className="flex-1 overflow-y-auto px-3 py-4 sm:px-4 sm:py-5">
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          {t.messages.map((m) => <Message key={m.id} m={m} />)}
          <div ref={end} />
        </div>
      </div>

      {/* mobile: chat-app style bar (attach · text · send) pinned at the bottom; desktop: card with a button row */}
      <div className="border-t border-line bg-surface p-2.5 sm:border-0 sm:bg-transparent sm:p-4 sm:pt-0">
        <div className="mx-auto flex max-w-3xl items-end gap-1.5 sm:block sm:rounded-card sm:border sm:border-line sm:bg-surface sm:shadow-float">
          <textarea
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) send() }}
            placeholder={`Reply to ${t.userName}…`}
            className="order-2 sm:order-none max-h-28 min-w-0 flex-1 resize-none rounded-[20px] bg-subtle px-4 py-2.5 text-body outline-none placeholder:text-muted max-sm:h-10 sm:w-full sm:rounded-none sm:bg-transparent sm:py-3"
          />
          <div className="contents sm:flex sm:items-center sm:gap-1 sm:px-3 sm:pb-3">
            <Button variant="ghost" size="icon" className="order-1 size-10 shrink-0 sm:order-none sm:size-control-sm" aria-label="Attach" onClick={() => toast.info("Attachments", "Coming with the API")}><Paperclip className="size-4" /></Button>
            <span className="ml-auto mr-2 hidden text-caption text-muted sm:block">Ctrl + Enter to send</span>
            <Button size="sm" icon={Send} disabled={!text.trim()} onClick={send} aria-label="Send" className="order-3 sm:order-none max-sm:size-10 max-sm:justify-center max-sm:gap-0 max-sm:rounded-pill max-sm:px-0 max-sm:text-[0px]">Send</Button>
          </div>
        </div>
      </div>
    </section>
  )
}
