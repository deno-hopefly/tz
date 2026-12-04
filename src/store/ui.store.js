import { create } from "zustand"
import { persist } from "zustand/middleware"

const systemTheme = () =>
  window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light"

export const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme
}

export const useUIStore = create(
  persist(
    (set, get) => ({
      theme: systemTheme(),
      sidebarCollapsed: false,
      mobileSidebarOpen: false,
      toggleTheme: () => {
        const theme = get().theme === "dark" ? "light" : "dark"
        applyTheme(theme)
        set({ theme })
      },
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setMobileSidebar: (v) => set({ mobileSidebarOpen: v }),
    }),
    {
      name: "tizopay-admin-ui",
      partialize: ({ theme, sidebarCollapsed }) => ({ theme, sidebarCollapsed }),
      onRehydrateStorage: () => (state) => state && applyTheme(state.theme),
    },
  ),
)

// Apply once on load (index.html also sets it early to avoid a flash).
applyTheme(useUIStore.getState().theme)
