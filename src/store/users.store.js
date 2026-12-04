import { create } from "zustand"
import { USERS } from "@/data/mock"

/**
 * TEMPORARY mock store so Users list, User profile and KYC queue share the same data.
 * When the API is ready this becomes React Query (users.queries.js / kyc.queries.js) and is deleted.
 */
const patch = (set, id, data) => set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, ...data } : u)) }))

export const useUsersStore = create((set) => ({
  users: USERS,
  setStatus: (id, status) => patch(set, id, { status }),
  setKyc: (id, kyc, review) => patch(set, id, { kyc, kycReview: review }),
}))
