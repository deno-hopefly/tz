import DetailList from "@/components/ui/DetailList"
import { formatDate } from "@/utils/format"
import { cn } from "@/utils/cn"

export function MatchScore({ value }) {
  const tone = value >= 90 ? "text-success-text" : value >= 80 ? "text-warning-text" : "text-danger-text"
  const bar = value >= 90 ? "bg-success" : value >= 80 ? "bg-warning" : "bg-danger"
  return (
    <span className="flex items-center gap-2">
      <span className="h-1.5 w-16 overflow-hidden rounded-pill bg-subtle">
        <span className={cn("block h-full rounded-pill", bar)} style={{ width: `${value}%` }} />
      </span>
      <span className={cn("text-body-strong tabular", tone)}>{value}%</span>
    </span>
  )
}

/** Data the KYC provider read from the document. */
export default function KycDetails({ user, kyc, columns = 2 }) {
  return (
    <DetailList
      columns={columns}
      items={[
        { label: "Name on document", value: user.name },
        { label: "Document type", value: kyc.docType },
        { label: "Document number", value: kyc.docNumber, copy: kyc.docNumber, mono: true },
        { label: "Date of birth", value: formatDate(user.dob).split(",")[0] },
        { label: "Nationality", value: user.country },
        { label: "Face match score", value: <MatchScore value={kyc.matchScore} /> },
      ]}
    />
  )
}
