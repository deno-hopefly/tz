import { create } from "zustand"

const KEY = "tz-admin"
const save = (user) => sessionStorage.setItem(KEY, JSON.stringify(user))

// Mock session until the backend is ready (Step: API integration)
export const useAuthStore = create((set, get) => ({
  user: JSON.parse(sessionStorage.getItem(KEY) || "null"),
  login: (user) => {
    save(user)
    set({ user })
  },
  updateUser: (data) => {
    const user = { ...get().user, ...data }
    save(user)
    set({ user })
  },
  // logout confirmation (LogoutConfirm in AdminLayout)
  logoutPrompt: false,
  askLogout: () => set({ logoutPrompt: true }),
  cancelLogout: () => set({ logoutPrompt: false }),
  logout: () => {
    sessionStorage.removeItem(KEY)
    set({ user: null, logoutPrompt: false })
  },
}))
