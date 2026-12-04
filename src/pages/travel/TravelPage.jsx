import { ArrowRight, Hourglass, Percent, Plane, PlaneTakeoff } from "lucide-react"
import ServicePage, { serviceNumbers } from "@/components/services/ServicePage"
import OrdersPanel from "@/components/services/OrdersPanel"
import { CABINS } from "@/data/travel.mock"
import { useTravelStore } from "@/store/services.stores"
import { mockRetry } from "@/store/createServiceStore"
import { formatMoney, formatNumber } from "@/utils/format"

const day = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
const Route = ({ o }) => <span className="inline-flex items-center gap-1.5 font-medium">{o.from} <ArrowRight className="size-3.5 text-muted" /> {o.to}{o.roundTrip && <span className="text-caption font-normal text-muted">· return</span>}</span>

export default function TravelPage() {
  const orders = useTravelStore((s) => s.orders)
  const updateOrder = useTravelStore((s) => s.updateOrder)
  const n = serviceNumbers(orders, { ok: ["Confirmed"] })
  const upcoming = n.good.filter((o) => new Date(o.departAt) - Date.now() < 7 * 86400000)

  return (
    <ServicePage
      title="Travel"
      useStore={useTravelStore}
      ordersLabel="Bookings"
      providersLabel="Airlines"
      providerName="Airline"
      stats={[
        { label: "Booked today", value: formatMoney(n.todayValue), icon: Plane, tone: "brand", meta: <><span className="font-medium text-ink">{n.today.length}</span> bookings</> },
        { label: "Flying in 7 days", value: formatNumber(upcoming.length), icon: PlaneTakeoff, tone: "info", meta: "Confirmed tickets" },
        { label: "Needs attention", value: formatNumber(n.attention.length), icon: Hourglass, tone: "warning", meta: "Ticketing pending or failed" },
        { label: "Commission earned", value: formatMoney(n.commission), icon: Percent, tone: "success", meta: `On ${formatMoney(n.gmv)} booked` },
      ]}
    >
      <OrdersPanel
        service="Flight"
        orders={orders}
        updateOrder={updateOrder}
        statuses={["Confirmed", "Pending", "Failed", "Cancelled", "Refunded"]}
        attention={["Pending", "Failed", "Cancelled"]}
        categories={{ label: "All cabins", key: (o) => o.cabin, options: CABINS }}
        emptyIcon={Plane}
        dateLabel="Booked"
        search={(o) => `${o.airline} ${o.from} ${o.to} ${o.pnr || ""}`}
        columns={[
          { key: "f", header: "Flight", render: (o) => <span className="flex flex-col"><Route o={o} /><span className="text-caption text-muted">{o.airline} · {o.cabin}</span></span> },
          { key: "d", header: "Departure", render: (o) => <span className="flex flex-col"><span>{day(o.departAt)}</span><span className="text-caption text-muted">{o.pax} {o.pax > 1 ? "passengers" : "passenger"}</span></span> },
          { key: "p", header: "PNR", render: (o) => o.pnr ? <span className="font-mono text-caption">{o.pnr}</span> : <span className="text-muted">—</span> },
        ]}
        modal={(o) => ({
          title: `${o.from} → ${o.to} · ${o.airline}`,
          subtitle: o.cancelReason && <div className="rounded-sm bg-warning-bg px-4 py-3 text-body text-warning-text"><span className="font-medium">Cancelled:</span> {o.cancelReason}. Refund the user once the airline confirms.</div>,
          details: [
            { label: "Route", value: <Route o={o} /> },
            { label: "PNR", value: o.pnr || "Not issued", copy: o.pnr || undefined, mono: !!o.pnr },
            { label: "Departure", value: day(o.departAt) },
            { label: "Return", value: o.returnAt ? day(o.returnAt) : "One way" },
            { label: "Cabin", value: o.cabin },
            { label: "Passengers", value: o.pax },
          ],
        })}
        onRetry={mockRetry("Confirmed")}
      />
    </ServicePage>
  )
}
