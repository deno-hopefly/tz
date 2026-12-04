import { useNavigate } from "react-router-dom"
import { LogOut } from "lucide-react"
import ConfirmModal from "@/components/ui/ConfirmModal"
import { useAuthStore } from "@/store/auth.store"

/** One logout confirmation for the whole panel (opened from header menu + sidebar). */
export default function LogoutConfirm() {
  const { logoutPrompt, cancelLogout, logout } = useAuthStore()
  const navigate = useNavigate()

  return (
    <ConfirmModal
      open={logoutPrompt}
      onClose={cancelLogout}
      tone="danger"
      icon={LogOut}
      title="Log out?"
      description="You will be signed out of the admin panel and need to sign in again to continue."
      confirmLabel="Log out"
      hideNote
      onConfirm={() => { logout(); navigate("/login", { replace: true }) }}
    />
  )
}
