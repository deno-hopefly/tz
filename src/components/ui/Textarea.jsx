import { forwardRef } from "react"
import { cn } from "@/utils/cn"

const Textarea = forwardRef(function Textarea({ label, error, hint, className, rows = 3, ...props }, ref) {
  return (
    <label className={cn("flex flex-col gap-label", className)}>
      {label && <span className="text-body-strong">{label}</span>}
      <textarea
        ref={ref}
        rows={rows}
        className={cn(
          "resize-none rounded-sm border bg-surface px-3 py-2.5 text-body outline-none placeholder:text-muted focus:border-ink",
          error ? "border-danger" : "border-line-strong",
        )}
        {...props}
      />
      {error ? <span className="text-caption text-danger-text">{error}</span> : hint && <span className="text-caption text-muted">{hint}</span>}
    </label>
  )
})
export default Textarea
