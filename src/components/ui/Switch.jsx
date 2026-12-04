import { cn } from "@/utils/cn"

/** Toggle (same look as the app's red switches). */
export default function Switch({ checked, onChange, disabled, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-pill transition-colors disabled:opacity-50",
        checked ? "bg-brand" : "bg-line-strong",
      )}
    >
      <span className={cn("absolute top-0.5 left-0.5 size-5 rounded-pill bg-white shadow-float transition-transform", checked && "translate-x-5")} />
    </button>
  )
}
