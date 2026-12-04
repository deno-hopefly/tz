import { create } from "zustand"

let id = 0

export const useToastStore = create((set) => ({
  toasts: [],
  push: (t) => {
    const tid = ++id
    set((s) => ({ toasts: [...s.toasts, { id: tid, ...t }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== tid) })), t.duration || 4000)
  },
  dismiss: (tid) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== tid) })),
}))

/** toast.success("Saved") · toast.error("Failed", "details") · toast.info(...) */
export const toast = {
  success: (title, text) => useToastStore.getState().push({ tone: "success", title, text }),
  error: (title, text) => useToastStore.getState().push({ tone: "danger", title, text }),
  info: (title, text) => useToastStore.getState().push({ tone: "info", title, text }),
  warning: (title, text) => useToastStore.getState().push({ tone: "warning", title, text }),
}
