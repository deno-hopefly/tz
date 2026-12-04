import { useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { MessagesSquare } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import EmptyState from "@/components/ui/EmptyState"
import TicketList from "@/components/support/TicketList"
import TicketConversation from "@/components/support/TicketConversation"
import TicketDetails from "@/components/support/TicketDetails"
import { useSupportStore } from "@/store/support.store"

/** Support inbox: list | conversation | details. Full height (route handle.fullHeight). */
export default function SupportPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const tickets = useSupportStore((s) => s.tickets)
  const [details, setDetails] = useState(false)
  const ticket = tickets.find((t) => t.id === id)

  return (
    <>
      <PageHeader title="Support tickets" />

      <div className="flex min-h-0 flex-1 overflow-hidden rounded-card border border-line bg-surface">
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
