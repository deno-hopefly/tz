import { Ban, ExternalLink, Snowflake, Sun, UserCheck } from "lucide-react"
import { actionsFor } from "./UserActionModal"
import Modal, { ModalSection, ModalStats } from "@/components/ui/Modal"
import DetailList from "@/components/ui/DetailList"
import StatusBadge from "@/components/ui/StatusBadge"
import Button from "@/components/ui/Button"
import { formatDate, formatMoney, formatNumber } from "@/utils/format"

/** Quick view of a user (opened from the Users table). Full profile = User Detail page. */
export default function UserViewModal({ user, onClose, onAction, onOpenProfile }) {
  if (!user) return null
  const acts = actionsFor(user.status)
  const dateOnly = (d) => formatDate(d).split(",")[0]

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      avatar={user.name}
      title={user.name}
      badges={<><StatusBadge status={user.status} /><StatusBadge status={user.kyc === "Not started" ? "KYC not started" : `KYC ${user.kyc}`} tone={toneOf(user.kyc)} /></>}
      subtitle={`${user.email} · ${user.id}`}
      footerStart={
        <button type="button" onClick={onOpenProfile} className="flex h-control items-center justify-center gap-2 rounded-pill bg-subtle px-5 text-body-strong text-ink transition-colors hover:bg-line">
          <ExternalLink className="size-4" /> Open full profile
        </button>
      }
      footer={
        <>
          {acts.freeze === "freeze" && (
            <Button variant="info-soft" icon={Snowflake} onClick={() => onAction("freeze")}>Freeze wallet</Button>
          )}
          {acts.freeze === "unfreeze" && (
            <Button variant="success-soft" icon={Sun} onClick={() => onAction("unfreeze")}>Unfreeze wallet</Button>
          )}
          {acts.block === "block" ? (
          <Button variant="danger-soft" icon={Ban} onClick={() => onAction("block")}>Block user</Button>
        ) : (
          <Button variant="success-soft" icon={UserCheck} onClick={() => onAction("unblock")}>Unblock user</Button>
        )}
        </>
      }
    >
      <div className="flex flex-col gap-section">
        <ModalStats
          items={[
            { label: "Total balance", value: formatMoney(user.balance) },
            { label: "Transactions", value: formatNumber(user.txnCount) },
            { label: "Virtual cards", value: user.cards },
            { label: "Wallets", value: user.wallets.length },
          ]}
        />

        <ModalSection title="Personal information">
          <DetailList
            items={[
              { label: "Full name", value: user.name },
              { label: "User ID", value: user.id, copy: user.id, mono: true },
              { label: "Email", value: user.email, copy: user.email },
              { label: "Phone", value: user.phone },
              { label: "Date of birth", value: dateOnly(user.dob) },
              { label: "Country", value: user.country },
            ]}
          />
        </ModalSection>

        <ModalSection title="Account & security">
          <DetailList
            items={[
              { label: "Wallet currencies", value: user.wallets.join(", ") },
              { label: "Two-factor auth", value: user.twoFA ? "Enabled" : "Disabled" },
              { label: "Referral code", value: user.referral, copy: user.referral || undefined, mono: !!user.referral },
              { label: "Last login", value: formatDate(user.lastLogin) },
              { label: "Last device", value: user.device },
              { label: "Joined", value: formatDate(user.joined) },
            ]}
          />
        </ModalSection>
      </div>
    </Modal>
  )
}

const toneOf = (kyc) => ({ Approved: "success", Pending: "warning", Rejected: "danger" })[kyc] || "neutral"
