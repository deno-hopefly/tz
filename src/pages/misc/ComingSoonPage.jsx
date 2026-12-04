import { useLocation } from "react-router-dom"
import { Hammer } from "lucide-react"
import PageHeader from "@/components/ui/PageHeader"
import Card from "@/components/ui/Card"
import EmptyState from "@/components/ui/EmptyState"
import { NAVIGATION } from "@/constants/navigation"

export default function ComingSoonPage() {
  const { pathname } = useLocation()
  const item = NAVIGATION.flatMap((g) => g.items).find((i) => pathname.startsWith(i.to))
  return (
    <>
      <PageHeader title={item?.label || "Page"} breadcrumb={[{ label: "Dashboard", to: "/dashboard" }, { label: item?.label || "Page" }]} />
      <Card>
        <EmptyState icon={Hammer} title="This module is next in line" text="It will be built step by step using the same templates." />
      </Card>
    </>
  )
}
