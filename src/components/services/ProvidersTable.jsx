import { useState } from "react"
import { AlertTriangle, PlugZap } from "lucide-react"
import Switch from "@/components/ui/Switch"
import StatusBadge from "@/components/ui/StatusBadge"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { toast } from "@/store/toast.store"
import { formatNumber } from "@/utils/format"
import { cn } from "@/utils/cn"

const HEALTH_WARN = 90

/**
 * Shared providers / partners list for every service.
 * providers: [{ id, name, category, country, aggregator, commission, successRate, avgSecs, orders24h, enabled, note? }]
 */
export default function ProvidersTable({ providers, onToggle, nameLabel = "Provider" }) {
  const [off, setOff] = useState(null)
  const toggle = (p, on) => {
    if (!on) return setOff(p)
    onToggle(p.id, true)
    toast.success(`${p.name} turned on`, "Users can pay this provider again")
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-body">
          <thead>
            <tr className="h-row-head border-b border-line text-left text-caption text-muted">
              <th className="px-card font-medium">{nameLabel}</th>
              <th className="px-3 font-medium">Via</th>
              <th className="px-3 text-right font-medium">Success (24h)</th>
              <th className="px-3 text-right font-medium">Avg. time</th>
              <th className="px-3 text-right font-medium">Orders (24h)</th>
              <th className="px-3 text-right font-medium">Commission</th>
              <th className="px-card text-center font-medium">Live</th>
            </tr>
          </thead>
          <tbody>
            {providers.map((p) => {
              const weak = p.enabled && p.successRate < HEALTH_WARN
              return (
                <tr key={p.id} className="h-row border-b border-line last:border-0">
                  <td className="px-card py-2.5">
                    <span className="flex items-center gap-2 text-body-strong">
                      {p.name}
                      {!p.enabled && <StatusBadge status="Off" tone="neutral" />}
                    </span>
                    <span className="block text-caption text-muted">{p.category} · {p.country}{p.note && <span className="text-danger-text"> · {p.note}</span>}</span>
                  </td>
                  <td className="px-3 text-secondary">{p.aggregator}</td>
                  <td className="px-3 text-right">
                    <span className={cn("inline-flex items-center gap-1 font-medium tabular", weak ? "text-danger-text" : p.enabled ? "text-success-text" : "text-muted")}>
                      {weak && <AlertTriangle className="size-3.5" />}{p.enabled ? `${p.successRate}%` : "—"}
                    </span>
                  </td>
                  <td className="px-3 text-right tabular text-secondary">{p.enabled ? `${p.avgSecs}s` : "—"}</td>
                  <td className="px-3 text-right tabular">{formatNumber(p.orders24h)}</td>
                  <td className="px-3 text-right tabular">{p.commission}%</td>
                  <td className="px-card"><span className="flex justify-center"><Switch checked={p.enabled} label={`${p.name} live`} onChange={(on) => toggle(p, on)} /></span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="flex items-center gap-1.5 border-t border-line px-card py-3 text-caption text-muted">
        <AlertTriangle className="size-3.5" /> Red = success rate under {HEALTH_WARN}% in the last 24h. Consider turning it off until the provider fixes it.
      </p>

      <ConfirmModal
        open={!!off}
        onClose={() => setOff(null)}
        icon={PlugZap}
        title={off ? `Turn off ${off.name}?` : ""}
        description="Users see it as temporarily unavailable in the app."
        impact={["New orders are blocked", "Orders already in progress still complete"]}
        reasons={[{ value: "Provider outage", label: "Provider outage" }, { value: "High failure rate", label: "High failure rate" }, { value: "Contract issue", label: "Contract / commercial issue" }]}
        confirmLabel="Turn off"
        onConfirm={async () => { onToggle(off.id, false); toast.success(`${off.name} turned off`) }}
      />
    </>
  )
}
