import { useState } from "react"
import Card from "@/components/ui/Card"
import Select from "@/components/ui/Select"
import Timeline from "@/components/ui/Timeline"
import StatusBadge from "@/components/ui/StatusBadge"

export default function ActivityTab({ detail }) {
  const [by, setBy] = useState("all")
  const items = detail.activity
    .filter((a) => by === "all" || a.by === by)
    .map((a) => ({ ...a, tag: a.by === "admin" ? <StatusBadge status="Admin action" tone="info" /> : null }))

  return (
    <Card
      title="Activity log"
      subtitle="User activity and admin actions on this account"
      action={
        <Select size="sm" value={by} onChange={setBy}
          options={[{ value: "all", label: "All activity" }, { value: "user", label: "By user" }, { value: "admin", label: "By admins" }]} />
      }
    >
      <Timeline items={items} />
    </Card>
  )
}
