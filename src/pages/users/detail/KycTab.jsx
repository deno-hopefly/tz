import { useState } from "react"
import { CheckCircle2, FileImage, RotateCcw, XCircle } from "lucide-react"
import Card from "@/components/ui/Card"
import StatusBadge from "@/components/ui/StatusBadge"
import Timeline from "@/components/ui/Timeline"
import Button from "@/components/ui/Button"
import EmptyState from "@/components/ui/EmptyState"
import KycDocuments from "@/components/kyc/KycDocuments"
import KycDetails from "@/components/kyc/KycDetails"
import KycDecisionModal from "@/components/kyc/KycDecisionModal"
import { toast } from "@/store/toast.store"
import { formatDate } from "@/utils/format"

export default function KycTab({ user, detail }) {
  const { kyc } = detail
  const [decision, setDecision] = useState(null)

  if (user.kyc === "Not started") {
    return (
      <Card>
        <EmptyState
          icon={FileImage}
          title="KYC not started"
          text="This user hasn't submitted identity documents yet."
          action={<Button variant="secondary" size="sm" onClick={() => toast.info("Reminder sent", `${user.name} will get a push notification.`)}>Send reminder</Button>}
        />
      </Card>
    )
  }

  return (
    <div className="grid gap-section xl:grid-cols-3">
      <div className="flex flex-col gap-section xl:col-span-2">
        <Card title="Submitted documents" subtitle={`${kyc.docType} · submitted ${formatDate(kyc.submitted)}`} action={<StatusBadge status={user.kyc} />}>
          <KycDocuments documents={kyc.documents} docType={kyc.docType} owner={user.name} />
        </Card>
        <Card title="Extracted details" subtitle="Read from the document by the KYC provider">
          <KycDetails user={user} kyc={kyc} />
        </Card>
      </div>

      <div className="flex flex-col gap-section">
        <Card title="Review" subtitle="Decision is saved in the audit log">
          <div className="flex flex-col gap-2">
            <Button variant="success" className="w-full justify-center" icon={CheckCircle2} disabled={user.kyc === "Approved"} onClick={() => setDecision("approve")}>Approve KYC</Button>
            <Button variant="secondary" className="w-full justify-center" icon={RotateCcw} onClick={() => setDecision("resubmit")}>Ask to resubmit</Button>
            <Button variant="danger-soft" className="w-full justify-center" icon={XCircle} disabled={user.kyc === "Rejected"} onClick={() => setDecision("reject")}>Reject KYC</Button>
          </div>
        </Card>
        <Card title="Verification history">
          <Timeline items={kyc.history} />
        </Card>
      </div>

      <KycDecisionModal decision={decision} user={user} onClose={() => setDecision(null)} />
    </div>
  )
}
