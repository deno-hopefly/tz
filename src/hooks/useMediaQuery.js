import { useSyncExternalStore } from "react"

/** true while the media query matches, e.g. useMediaQuery("(max-width: 767px)") */
export function useMediaQuery(query) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query)
      m.addEventListener("change", cb)
      return () => m.removeEventListener("change", cb)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** Phones and small tablets (below Tailwind `md`). */
export const useIsMobile = () => useMediaQuery("(max-width: 767px)")
