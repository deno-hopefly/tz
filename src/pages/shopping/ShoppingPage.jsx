import { Hourglass, Package, Percent, RotateCcw, ShoppingBag, Truck } from "lucide-react"
import ServicePage, { serviceNumbers } from "@/components/services/ServicePage"
import OrdersPanel from "@/components/services/OrdersPanel"
import { SHOP_CATEGORIES } from "@/data/shopping.mock"
import { useShoppingStore } from "@/store/services.stores"
import { mockRetry } from "@/store/createServiceStore"
import { formatMoney, formatNumber } from "@/utils/format"
import { cn } from "@/utils/cn"

const STEPS = ["Placed", "Shipped", "Delivered"]

/** Placed -> Shipped -> Delivered progress. */
function DeliverySteps({ status }) {
  const at = STEPS.indexOf(status === "Returned" ? "Delivered" : status)
  if (at < 0) return null
  return (
    <div className="flex items-center gap-2">
      {STEPS.map((s, i) => (
        <div key={s} className="flex flex-1 flex-col gap-1.5">
          <div className={cn("h-1.5 rounded-pill", i <= at ? "bg-success" : "bg-subtle")} />
          <span className={cn("text-caption", i <= at ? "font-medium text-ink" : "text-muted")}>{s}</span>
        </div>
      ))}
    </div>
  )
}

export default function ShoppingPage() {
  const orders = useShoppingStore((s) => s.orders)
  const updateOrder = useShoppingStore((s) => s.updateOrder)
  const n = serviceNumbers(orders, { ok: ["Placed", "Shipped", "Delivered"] })
  const inTransit = orders.filter((o) => o.status === "Shipped")
  const returns = orders.filter((o) => o.status === "Returned")

  return (
    <ServicePage
      title="Shopping"
      useStore={useShoppingStore}
      providersLabel="Merchants"
      providerName="Merchant"
      stats={[
        { label: "Sales today", value: formatMoney(n.todayValue), icon: ShoppingBag, tone: "brand", meta: <><span className="font-medium text-ink">{n.today.length}</span> orders</> },
        { label: "In transit", value: formatNumber(inTransit.length), icon: Truck, tone: "info", meta: <><span className="font-medium text-ink">{returns.length}</span> returned, waiting refund</> },
        { label: "Needs attention", value: formatNumber(n.attention.length), icon: Hourglass, tone: "warning", meta: "Payment pending, failed or returned" },
        { label: "Commission earned", value: formatMoney(n.commission), icon: Percent, tone: "success", meta: `On ${formatMoney(n.gmv)} sales` },
      ]}
    >
      <OrdersPanel
        service="Shopping"
        orders={orders}
        updateOrder={updateOrder}
        statuses={["Pending", "Placed", "Shipped", "Delivered", "Returned", "Failed", "Cancelled", "Refunded"]}
        attention={["Pending", "Failed", "Returned"]}
        categories={{ label: "All categories", key: (o) => o.category, options: SHOP_CATEGORIES }}
        emptyIcon={Package}
        search={(o) => `${o.product} ${o.merchant} ${o.tracking || ""}`}
        columns={[
          { key: "pr", header: "Product", render: (o) => <span className="flex flex-col"><span className="max-w-56 truncate text-body-strong">{o.product}{o.qty > 1 && ` × ${o.qty}`}</span><span className="text-caption text-muted">{o.merchant} · {o.category}</span></span> },
          { key: "sh", header: "Shipping", render: (o) => o.tracking ? <span className="flex flex-col"><span>{o.carrier}</span><span className="font-mono text-caption text-muted">{o.tracking}</span></span> : <span className="text-muted">—</span> },
        ]}
        modal={(o) => ({
          title: `${o.product} · ${o.merchant}`,
          subtitle: (
            <div className="flex flex-col gap-3">
              <DeliverySteps status={o.status} />
              {o.status === "Returned" && (
                <div className="flex gap-3 rounded-sm bg-warning-bg px-4 py-3 text-body text-warning-text">
                  <RotateCcw className="mt-0.5 size-4 shrink-0" /> <span><span className="font-medium">Returned:</span> {o.returnReason}. Refund once the merchant confirms they received it.</span>
                </div>
              )}
            </div>
          ),
          details: [
            { label: "Product", value: o.product },
            { label: "Quantity", value: o.qty },
            { label: "Merchant", value: o.merchant },
            { label: "Deliver to", value: o.address },
            { label: "Carrier", value: o.carrier || "—" },
            { label: "Tracking", value: o.tracking || "—", copy: o.tracking || undefined, mono: !!o.tracking },
          ],
        })}
        onRetry={mockRetry("Placed")}
      />
    </ServicePage>
  )
}
