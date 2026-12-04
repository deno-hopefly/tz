import { useMemo, useState } from "react"
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom"
import {
  Ban, Bell, ChevronLeft, Download, KeyRound, LogOut, MoreHorizontal, Smartphone, Snowflake, Sun, UserCheck, UserX,
} from "lucide-react"
import DetailHeader from "@/components/ui/DetailHeader"
import Tabs from "@/components/ui/Tabs"
import Avatar from "@/components/ui/Avatar"
import Button from "@/components/ui/Button"
import StatusBadge from "@/components/ui/StatusBadge"
import DropdownMenu from "@/components/ui/DropdownMenu"
import Card from "@/components/ui/Card"
import EmptyState from "@/components/ui/EmptyState"
import { CopyButton } from "@/components/ui/DetailList"
import UserActionModal, { actionsFor } from "@/components/users/UserActionModal"
import { useUsersStore } from "@/store/users.store"
import { toast } from "@/store/toast.store"
import { getUserDetail } from "@/data/userDetail.mock"
import { useUserTransactions } from "./detail/txnColumns"
import OverviewTab from "./detail/OverviewTab"
import KycTab from "./detail/KycTab"
import WalletsTab from "./detail/WalletsTab"
import CardsTab from "./detail/CardsTab"
import TransactionsTab from "./detail/TransactionsTab"
import DevicesTab from "./detail/DevicesTab"
import ActivityTab from "./detail/ActivityTab"

const KYC_TONE = { Approved: "success", Pending: "warning", Rejected: "danger" }

export default function UserDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { users, setStatus } = useUsersStore()
  const user = users.find((u) => u.id === id)
  const detail = useMemo(() => (user ? getUserDetail(user) : null), [user])
  const [pending, setPending] = useState(null)
  const txnCount = useUserTransactions(id).length

  const tab = params.get("tab") || "overview"
  const goTo = (t) => setParams(t === "overview" ? {} : { tab: t }, { replace: true })

  if (!user) {
    return (
      <Card>
        <EmptyState icon={UserX} title="User not found" text={`No user with ID ${id}.`}
          action={<Button variant="secondary" size="sm" onClick={() => navigate("/users")}>Back to users</Button>} />
      </Card>
    )
  }

  const acts = actionsFor(user.status)
  const TABS = [
    { value: "overview", label: "Overview" },
    { value: "kyc", label: "KYC" },
    { value: "wallets", label: "Wallets", count: user.wallets.length },
    { value: "cards", label: "Cards", count: user.cards },
    { value: "transactions", label: "Transactions", count: txnCount },
    { value: "devices", label: "Devices & Sessions" },
    { value: "activity", label: "Activity log" },
  ]
  const props = { user, detail, goTo }

  return (
    <>
      <div className="flex items-center gap-2 text-caption text-muted">
        <Link to="/users" className="flex items-center gap-1 hover:text-ink">
          <ChevronLeft className="size-4" /> Users
        </Link>
        <span>/</span>
        <span className="text-secondary">{user.name}</span>
      </div>

      <DetailHeader
        leading={<Avatar name={user.name} size="lg" />}
        title={user.name}
        badges={
          <>
            <StatusBadge status={user.status} />
            <StatusBadge status={user.kyc === "Not started" ? "KYC not started" : `KYC ${user.kyc}`} tone={KYC_TONE[user.kyc]} />
          </>
        }
        meta={[
          <span key="id" className="flex items-center gap-1.5 font-mono text-caption">{user.id} <CopyButton value={user.id} /></span>,
          user.email,
          user.phone,
          user.country,
        ]}
        actions={
          <>
            {acts.freeze === "freeze" && <Button variant="info-soft" icon={Snowflake} onClick={() => setPending("freeze")}>Freeze wallet</Button>}
            {acts.freeze === "unfreeze" && <Button variant="success-soft" icon={Sun} onClick={() => setPending("unfreeze")}>Unfreeze wallet</Button>}
            {acts.block === "block"
              ? <Button variant="danger-soft" icon={Ban} onClick={() => setPending("block")}>Block user</Button>
              : <Button variant="success-soft" icon={UserCheck} onClick={() => setPending("unblock")}>Unblock user</Button>}
            <DropdownMenu
              trigger={({ toggle }) => <Button variant="secondary" size="icon" onClick={toggle} aria-label="More actions"><MoreHorizontal className="size-4" /></Button>}
              items={[
                { heading: "Security" },
                { label: "Reset 2FA", icon: KeyRound, onClick: () => toast.success("2FA reset", "User will set it up on next login.") },
                { label: "Reset mPIN", icon: Smartphone, onClick: () => toast.success("mPIN reset link sent") },
                { label: "Force logout", icon: LogOut, onClick: () => goTo("devices") },
                { divider: true },
                { label: "Send notification", icon: Bell, onClick: () => toast.info("Coming with Notifications module") },
                { label: "Export user data", icon: Download, onClick: () => toast.success("Export started", "You'll get a download link by email.") },
              ]}
            />
          </>
        }
      >
        <Tabs items={TABS} value={tab} onChange={goTo} className="border-t border-b-0" />
      </DetailHeader>

      {tab === "overview" && <OverviewTab {...props} />}
      {tab === "kyc" && <KycTab key={user.id} {...props} />}
      {tab === "wallets" && <WalletsTab {...props} />}
      {tab === "cards" && <CardsTab {...props} />}
      {tab === "transactions" && <TransactionsTab {...props} />}
      {tab === "devices" && <DevicesTab {...props} />}
      {tab === "activity" && <ActivityTab {...props} />}

      <UserActionModal action={pending} user={user} onClose={() => setPending(null)} onDone={(u, status) => setStatus(u.id, status)} />
    </>
  )
}
