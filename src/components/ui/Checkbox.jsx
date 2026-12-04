import { Check, Minus } from "lucide-react"
import { cn } from "@/utils/cn"

/** Checkbox. `indeterminate` shows a dash (some children checked). */
export default function Checkbox({ checked, indeterminate, onChange, disabled, label }) {
  const on = checked || indeterminate
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : !!checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-sm border transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        on ? "border-brand bg-brand text-white" : "border-line-strong bg-surface hover:border-ink",
      )}
    >
      {indeterminate ? <Minus className="size-3.5" strokeWidth={3} /> : checked && <Check className="size-3.5" strokeWidth={3} />}
    </button>
  )
}
