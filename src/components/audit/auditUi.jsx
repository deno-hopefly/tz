import StatusBadge from "@/components/ui/StatusBadge"

const TONE = { Critical: "danger", High: "warning", Normal: "neutral" }
export const SeverityBadge = ({ severity }) => <StatusBadge status={severity} tone={TONE[severity]} />
