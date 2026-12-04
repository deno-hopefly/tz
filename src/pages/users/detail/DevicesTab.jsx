import { useState } from "react"
import { LogOut, Monitor, Smartphone, Tablet } from "lucide-react"
import Card from "@/components/ui/Card"
import Button from "@/components/ui/Button"
import StatusBadge from "@/components/ui/StatusBadge"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { toast } from "@/store/toast.store"
import { formatDate } from "@/utils/format"

const iconFor = (name) => (/iPad/.test(name) ? Tablet : /Chrome|Safari · mac|Windows/.test(name) ? Monitor : Smartphone)

export default function DevicesTab({ user, detail }) {
  const [devices, setDevices] = useState(detail.devices)
  const [target, setTarget] = useState(null) // device | "all"

  return (
    <Card
      title="Devices & sessions"
      subtitle="Where this user is signed in"
      action={<Button variant="danger-soft" size="sm" icon={LogOut} disabled={!devices.length} onClick={() => setTarget("all")}>Log out all</Button>}
      flush
    >
      {devices.map((d) => {
        const Icon = iconFor(d.name)
        return (
          <div key={d.id} className="flex items-center gap-4 border-t border-line px-card py-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-subtle"><Icon className="size-5" strokeWidth={1.75} /></span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-body-strong">{d.name} {d.current && <StatusBadge status="Current" tone="success" />}</p>
              <p className="text-caption text-muted">{d.ip} · {d.location} · Last active {formatDate(d.lastActive)}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setTarget(d)}>Log out</Button>
          </div>
        )
      })}
      {!devices.length && <p className="border-t border-line px-card py-6 text-body text-muted">No active sessions.</p>}

      <ConfirmModal
        open={!!target}
        onClose={() => setTarget(null)}
        tone="danger"
        icon={LogOut}
        title={target === "all" ? "Log out of all devices?" : "Log out this device?"}
        description={target === "all" ? `${user.name} will be signed out everywhere.` : `${target?.name} will be signed out.`}
        confirmLabel="Log out"
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 400))
          setDevices((list) => (target === "all" ? [] : list.filter((x) => x.id !== target.id)))
          toast.success("Session ended")
        }}
      />
    </Card>
  )
}
