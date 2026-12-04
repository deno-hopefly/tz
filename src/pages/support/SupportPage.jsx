import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { MessagesSquare } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import EmptyState from "@/components/ui/EmptyState"
import TicketList from "@/components/support/TicketList"
import TicketConversation from "@/components/support/TicketConversation"
import TicketDetails from "@/components/support/TicketDetails"
import { useSupportStore } from "@/store/support.store"
import { cn } from "@/utils/cn"

/** Support inbox: list | conversation | details. Full height (route handle.fullHeight). */
export default function SupportPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const tickets = useSupportStore((s) => s.tickets)
  const [details, setDetails] = useState(false)
  const ticket = tickets.find((t) => t.id === id)

  return (
    <>
      {/* mobile: an open ticket uses the whole screen (no page title) */}
      <div className={ticket ? "max-md:hidden" : undefined}><PageHeader title="Support tickets" /></div>

      <div className={cn("relative flex min-h-0 flex-1 overflow-hidden rounded-card border border-line bg-surface",
        // mobile: edge to edge, down to the bottom menu (layout keeps 96px for it, the menu is 64px)
        "max-md:-mx-page-sm max-md:-mb-8 max-md:rounded-none max-md:border-x-0 max-md:border-b-0", !ticket && "max-md:-mt-3", ticket && "max-md:-mt-page-sm max-md:border-t-0")}>
        <TicketList tickets={tickets} activeId={ticket?.id} onSelect={(tid) => navigate(`/support/${tid}`)} />
        {ticket ? (
          <>
            <TicketConversation ticket={ticket} onBack={() => navigate("/support")} onToggleDetails={() => setDetails((v) => !v)} />
            <TicketDetails ticket={ticket} open={details} onClose={() => setDetails(false)} />
          </>
        ) : (
          <div className="hidden flex-1 items-center justify-center md:flex">
            <EmptyState icon={MessagesSquare} title="Select a ticket" text="Pick a ticket from the list to read and reply." />
          </div>
        )}
      </div>
    </>
  )
}
