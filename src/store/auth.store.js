import { create } from "zustand"

// Mock session until the backend is ready (Step: API integration)
export const useAuthStore = create((set) => ({
  user: JSON.parse(sessionStorage.getItem("tz-admin") || "null"),
  login: (user) => {
    sessionStorage.setItem("tz-admin", JSON.stringify(user))
    set({ user })
  },
  logout: () => {
    sessionStorage.removeItem("tz-admin")
    set({ user: null })
  },
}))
