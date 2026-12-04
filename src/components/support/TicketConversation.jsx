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
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <Button variant="secondary" size="icon" className="size-control-sm shrink-0 md:hidden" onClick={onBack} aria-label="Back"><ChevronLeft className="size-4" /></Button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-mono">#{t.id}</h3>
            <StatusBadge status={t.status} />
          </div>
          <p className="truncate text-caption text-muted">{t.subject}</p>
        </div>
        <Button variant="ghost" size="icon" className="size-control-sm" aria-label="Star" onClick={() => update(t.id, { starred: !t.starred })}>
          <Star className={cn("size-4", t.starred && "fill-gold text-gold")} />
        </Button>
        {!t.assignee && <Button variant="secondary" size="sm" icon={UserCheck} onClick={assignMe}>Assign to me</Button>}
        {closed ? (
          <Button variant="secondary" size="sm" icon={RotateCcw} onClick={() => setStatus("Open")}>Reopen</Button>
        ) : (
          <Button size="sm" icon={CheckCircle2} onClick={() => setStatus("Resolved")}>Resolve</Button>
        )}
        <Button variant="secondary" size="icon" className="size-control-sm hidden md:flex xl:hidden" onClick={onToggleDetails} aria-label="Details"><PanelRight className="size-4" /></Button>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-5">
        <div className="mx-auto flex max-w-3xl flex-col gap-4">
          {t.messages.map((m) => <Message key={m.id} m={m} />)}
          <div ref={end} />
        </div>
      </div>

      <div className="p-4 pt-0">
        <div className="mx-auto max-w-3xl rounded-card border border-line bg-surface shadow-float">
          <textarea
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) send() }}
            placeholder={`Reply to ${t.userName}…`}
            className="w-full resize-none bg-transparent px-4 py-3 text-body outline-none placeholder:text-muted"
          />
          <div className="flex items-center gap-1 px-3 pb-3">
            <Button variant="ghost" size="icon" className="size-control-sm" aria-label="Attach" onClick={() => toast.info("Attachments", "Coming with the API")}><Paperclip className="size-4" /></Button>
            <span className="ml-auto mr-2 hidden text-caption text-muted sm:block">Ctrl + Enter to send</span>
            <Button size="sm" icon={Send} disabled={!text.trim()} onClick={send}>Send</Button>
          </div>
        </div>
      </div>
    </section>
  )
}
