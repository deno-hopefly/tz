import { useEffect, useRef } from "react"

// Stack of open layers (modals, confirms). Escape closes ONLY the top-most one.
const stack = []

export function useEscapeStack(open, onEscape) {
  const cb = useRef(onEscape)
  cb.current = onEscape

  useEffect(() => {
    if (!open) return
    const token = {}
    stack.push(token)
    const onKey = (e) => {
      if (e.key === "Escape" && stack[stack.length - 1] === token) cb.current?.()
    }
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("keydown", onKey)
      stack.splice(stack.indexOf(token), 1)
    }
  }, [open])
}
