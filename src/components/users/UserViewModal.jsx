import { Ban, ExternalLink, Snowflake, Sun, UserCheck } from "lucide-react"
import { actionsFor } from "./UserActionModal"
import Modal, { ModalSection } from "@/components/ui/Modal"
import DetailList from "@/components/ui/DetailList"
import StatusBadge from "@/components/ui/StatusBadge"
import Avatar from "@/components/ui/Avatar"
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
      header={
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <Avatar name={user.name} size="lg" />
          <div className="min-w-0">
            <h2 className="truncate">{user.name}</h2>
            <p className="truncate text-caption text-muted">{user.email} · {user.id}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <StatusBadge status={user.status} />
              <StatusBadge status={user.kyc === "Not started" ? "KYC not started" : `KYC ${user.kyc}`} tone={toneOf(user.kyc)} />
            </div>
          </div>
        </div>
      }
      footerStart={
        acts.block === "block" ? (
          <Button variant="danger-soft" icon={Ban} onClick={() => onAction("block")}>Block user</Button>
        ) : (
          <Button variant="success-soft" icon={UserCheck} onClick={() => onAction("unblock")}>Unblock user</Button>
        )
      }
      footer={
        <>
          {acts.freeze === "freeze" && (
            <Button variant="info-soft" icon={Snowflake} onClick={() => onAction("freeze")}>Freeze wallet</Button>
          )}
          {acts.freeze === "unfreeze" && (
            <Button variant="success-soft" icon={Sun} onClick={() => onAction("unfreeze")}>Unfreeze wallet</Button>
          )}
          <Button icon={ExternalLink} onClick={onOpenProfile}>Open full profile</Button>
        </>
      }
    >
      <div className="flex flex-col gap-section">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Total balance", formatMoney(user.balance)],
            ["Transactions", formatNumber(user.txnCount)],
            ["Virtual cards", user.cards],
            ["Wallets", user.wallets.length],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1 rounded-sm bg-subtle px-4 py-3">
              <span className="text-caption text-muted">{k}</span>
              <span className="text-h3 tabular">{v}</span>
            </div>
          ))}
        </div>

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
              { label: "Joined", value: formatDate(user.joined), full: true },
            ]}
          />
        </ModalSection>
      </div>
    </Modal>
  )
}

const toneOf = (kyc) => ({ Approved: "success", Pending: "warning", Rejected: "danger" })[kyc] || "neutral"
