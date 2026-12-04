import { Navigate, Outlet } from "react-router-dom"
import { useAuthStore } from "@/store/auth.store"

export default function PublicRoute() {
  const user = useAuthStore((s) => s.user)
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />
}
