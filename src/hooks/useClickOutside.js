import { useEffect } from "react"

// Closes popovers on outside click or Escape.
export function useClickOutside(ref, onClose, active = true) {
  useEffect(() => {
    if (!active) return
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && onClose()
    const onKey = (e) => e.key === "Escape" && onClose()
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [ref, onClose, active])
}
