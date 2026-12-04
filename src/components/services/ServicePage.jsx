import { useSearchParams } from "react-router-dom"
import { Download } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import StatCard from "@/components/ui/StatCard"
import Button from "@/components/ui/Button"
import Tabs from "@/components/ui/Tabs"
import { toast } from "@/store/toast.store"
import ProvidersTable from "./ProvidersTable"

/**
 * Page shell for a service module: header, 4 KPIs, tabs [Orders | Providers].
 * useStore: a createServiceStore() hook. children: the <OrdersPanel/> for the Orders tab.
 */
export default function ServicePage({ title, useStore, stats, ordersLabel = "Orders", providersLabel, providerName, children }) {
  const orders = useStore((s) => s.orders)
  const providers = useStore((s) => s.providers)
  const updateProvider = useStore((s) => s.updateProvider)
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") === "providers" ? "providers" : "orders"

  return (
    <>
      <PageHeader title={title}
        actions={<Button variant="secondary" icon={Download} className="max-md:hidden" onClick={() => toast.success("Export started", `${orders.length} ${ordersLabel.toLowerCase()} · CSV`)}>Export</Button>} />

      <div className="grid grid-cols-2 gap-3 sm:gap-section xl:grid-cols-4">
        {stats.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      <Card flush>
        <Tabs value={tab} onChange={(v) => setParams(v === "orders" ? {} : { tab: v }, { replace: true })}
          items={[{ value: "orders", label: ordersLabel, count: orders.length }, { value: "providers", label: providersLabel, count: providers.length }]} />
        {tab === "orders" ? children : (
          <ProvidersTable providers={providers} nameLabel={providerName}
            onToggle={(id, on) => updateProvider(id, { enabled: on, note: on ? undefined : "Turned off by admin" })} />
        )}
      </Card>
    </>
  )
}

/** Common KPI numbers for a service. */
export function serviceNumbers(orders, { ok, attention = ["Pending", "Failed"] }) {
  const DAY = 24 * 3600000
  const today = orders.filter((o) => Date.now() - new Date(o.createdAt) < DAY)
  const good = orders.filter((o) => ok.includes(o.status))
  return {
    today,
    todayValue: today.reduce((s, o) => s + o.amount, 0),
    good,
    attention: orders.filter((o) => attention.includes(o.status)),
    commission: good.reduce((s, o) => s + o.commission, 0),
    gmv: good.reduce((s, o) => s + o.amount, 0),
  }
}
