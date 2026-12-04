import { create } from "zustand"
import { ADMINS, ROLES } from "@/data/admins.mock"

/** TEMPORARY mock store (replaced by React Query + API). */
export const useAdminsStore = create((set) => ({
  admins: ADMINS,
  roles: ROLES,
  updateAdmin: (id, data) => set((s) => ({ admins: s.admins.map((a) => (a.id === id ? { ...a, ...data } : a)) })),
  addAdmin: (admin) => set((s) => ({ admins: [admin, ...s.admins] })),
  removeAdmin: (id) => set((s) => ({ admins: s.admins.filter((a) => a.id !== id) })),
  saveRole: (role) =>
    set((s) => ({ roles: s.roles.some((r) => r.id === role.id) ? s.roles.map((r) => (r.id === role.id ? role : r)) : [...s.roles, role] })),
  deleteRole: (id) => set((s) => ({ roles: s.roles.filter((r) => r.id !== id) })),
}))
