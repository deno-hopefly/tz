import { BedDouble, CalendarCheck, Hourglass, Hotel, Percent } from "lucide-react"
import ServicePage, { serviceNumbers } from "@/components/services/ServicePage"
import OrdersPanel from "@/components/services/OrdersPanel"
import { CITIES } from "@/data/hotels.mock"
import { useHotelsStore } from "@/store/services.stores"
import { mockRetry } from "@/store/createServiceStore"
import { formatMoney, formatNumber } from "@/utils/format"

const day = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })

export default function HotelsPage() {
  const orders = useHotelsStore((s) => s.orders)
  const updateOrder = useHotelsStore((s) => s.updateOrder)
  const n = serviceNumbers(orders, { ok: ["Confirmed", "Completed"] })
  const checkins = orders.filter((o) => o.status === "Confirmed" && new Date(o.checkIn) - Date.now() < 3 * 86400000)
  const roomNights = n.good.reduce((s, o) => s + o.nights * o.rooms, 0)

  return (
    <ServicePage
      title="Hotels"
      useStore={useHotelsStore}
      ordersLabel="Bookings"
      providersLabel="Suppliers"
      providerName="Supplier"
      stats={[
        { label: "Booked today", value: formatMoney(n.todayValue), icon: Hotel, tone: "brand", meta: <><span className="font-medium text-ink">{n.today.length}</span> bookings</> },
        { label: "Check-ins in 3 days", value: formatNumber(checkins.length), icon: CalendarCheck, tone: "info", meta: "Confirmed stays" },
        { label: "Needs attention", value: formatNumber(n.attention.length), icon: Hourglass, tone: "warning", meta: "Pending or failed bookings" },
        { label: "Commission earned", value: formatMoney(n.commission), icon: Percent, tone: "success", meta: <><span className="font-medium text-ink">{formatNumber(roomNights)}</span> room nights</> },
      ]}
    >
      <OrdersPanel
        service="Hotel"
        orders={orders}
        updateOrder={updateOrder}
        statuses={["Confirmed", "Completed", "Pending", "Failed", "Cancelled", "Refunded"]}
        categories={{ label: "All cities", key: (o) => o.city, options: CITIES }}
        emptyIcon={BedDouble}
        dateLabel="Booked"
        search={(o) => `${o.hotel} ${o.city} ${o.confirmation || ""} ${o.supplier}`}
        columns={[
          { key: "h", header: "Hotel", render: (o) => <span className="flex flex-col"><span className="text-body-strong">{o.hotel}</span><span className="text-caption text-muted">{o.city} · via {o.supplier}</span></span> },
          { key: "st", header: "Stay", render: (o) => <span className="flex flex-col"><span>{day(o.checkIn)} – {day(o.checkOut)}</span><span className="text-caption text-muted">{o.nights} {o.nights > 1 ? "nights" : "night"} · {o.rooms} {o.rooms > 1 ? "rooms" : "room"}</span></span> },
        ]}
        modal={(o) => ({
          title: `${o.hotel} · ${o.city}`,
          subtitle: o.freeCancelUntil && o.status === "Confirmed" && (
            <div className="rounded-sm bg-info-bg px-4 py-3 text-body text-info-text">Free cancellation until <span className="font-medium">{day(o.freeCancelUntil)}</span>. After that the supplier keeps the money.</div>
          ),
          details: [
            { label: "Check-in", value: day(o.checkIn) },
            { label: "Check-out", value: day(o.checkOut) },
            { label: "Rooms · guests", value: `${o.rooms} · ${o.guests}` },
            { label: "Nights", value: o.nights },
            { label: "Confirmation", value: o.confirmation || "Not confirmed", copy: o.confirmation || undefined, mono: !!o.confirmation },
            { label: "Supplier", value: o.supplier },
          ],
        })}
        onRetry={mockRetry("Confirmed")}
      />
    </ServicePage>
  )
}
